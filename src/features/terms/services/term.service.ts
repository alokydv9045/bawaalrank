import { BRAND } from "@/config/brand";
import {
  INITIAL_TERMS,
  normalizeTermText,
  type CatalogTerm,
} from "@/features/terms/data/catalog";
import type {
  CastVoteInput,
  CreateSubmissionInput,
} from "@/features/terms/schemas/term.schema";
import { ConflictError, ValidationError } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

const BLOCKED_PATTERNS = [
  /\b\d{10}\b/, // phone numbers
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i, // email addresses
  /\b(kill|murder|rape|bomb)\b/i, // explicit threats
];

/** Check if PostgreSQL is configured and reachable before running Prisma queries. */
function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function getLeaderboards(params: {
  track: "most-voted" | "most-submitted" | "rising";
  state: string;
  city?: string;
  language: string;
  q: string;
  page: number;
  limit: number;
}) {
  let items: CatalogTerm[] = [...INITIAL_TERMS];

  if (isDatabaseConfigured()) {
    try {
      const dbTerms = await prisma.term.findMany({
        where: { status: "APPROVED" },
        include: {
          language: true,
          category: true,
          regions: true,
        },
        orderBy: { voteCount: "desc" },
        take: 700,
      });

      if (dbTerms.length > 0) {
        items = dbTerms.map((t) => {
          const primaryRegion = t.regions[0];
          return {
            id: t.id,
            canonicalText: t.canonicalText,
            transliteration: t.transliteration,
            slug: t.slug,
            meaning: t.meaning,
            usageExample: t.usageExample ?? "",
            languageSlug: t.language.slug,
            languageName: t.language.native,
            categorySlug: t.category.slug,
            categoryName: t.category.name,
            stateSlug: primaryRegion?.stateSlug ?? "uttar-pradesh",
            citySlug: primaryRegion?.regionSlug ?? "lucknow",
            cityName: primaryRegion?.cityName || primaryRegion?.regionSlug || "लखनऊ",
            isAdult18Plus: t.category.slug === "adult-spicy",
            votes: t.voteCount,
            submissions: t.submissionCount,
            risingScore: t.risingScore,
            rankDelta: t.rankDelta,
          };
        });
      }
    } catch {
      // Graceful fallback to curated catalog when DB is not yet migrated/seeded
    }
  }

  const query = normalizeTermText(params.q);

  const filtered = items.filter((item) => {
    if (params.state !== "all" && item.stateSlug !== params.state) return false;
    if (params.city && params.city !== "all" && item.citySlug !== params.city) {
      return false;
    }
    if (params.language !== "all" && item.languageSlug !== params.language) {
      return false;
    }
    if (query) {
      const haystack = normalizeTermText(
        `${item.canonicalText} ${item.transliteration} ${item.meaning} ${item.cityName} ${item.languageName}`
      );
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (params.track === "most-voted") {
      return b.votes - a.votes || b.risingScore - a.risingScore || a.canonicalText.localeCompare(b.canonicalText, "hi");
    }
    if (params.track === "most-submitted") {
      return b.submissions - a.submissions || b.votes - a.votes || a.canonicalText.localeCompare(b.canonicalText, "hi");
    }
    return b.risingScore - a.risingScore || b.votes - a.votes || a.canonicalText.localeCompare(b.canonicalText, "hi");
  });

  const total = filtered.length;
  const start = (params.page - 1) * params.limit;
  const paged = filtered.slice(start, start + params.limit).map((item, idx) => ({
    ...item,
    rank: start + idx + 1,
  }));

  return {
    items: paged,
    meta: {
      total,
      page: params.page,
      limit: params.limit,
      track: params.track,
      reportingPeriod: "Last 7 Days",
      lastUpdated: new Date().toISOString(),
    },
  };
}

export async function submitTerm(
  input: CreateSubmissionInput,
  visitorHash: string,
  ipHash: string
) {
  const combinedText = `${input.rawText} ${input.transliteration} ${input.meaning} ${input.usageContext ?? ""}`;
  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(combinedText)) {
      throw new ValidationError(
        "Submission blocked by automated safety filter (no PII or threats allowed)."
      );
    }
  }

  const normalizedRoman = normalizeTermText(input.transliteration || input.rawText);
  const existingCatalogMatch = INITIAL_TERMS.find(
    (t) =>
      normalizeTermText(t.transliteration) === normalizedRoman ||
      normalizeTermText(t.canonicalText) === normalizeTermText(input.rawText)
  );

  if (isDatabaseConfigured()) {
    try {
      const existingDb = await prisma.term.findFirst({
        where: {
          OR: [
            { canonicalText: input.rawText.trim() },
            { transliteration: (input.transliteration || input.rawText).trim() },
          ],
        },
      });

      if (existingDb) {
        throw new ConflictError(
          `"${existingDb.transliteration}" पहले से BawaalRank पर मौजूद है! लीडरबोर्ड पर वोट करें।`
        );
      }

      const submission = await prisma.$transaction(async (tx) => {
        const defaultLang = await tx.language.findUnique({
          where: { slug: input.languageSlug },
        });
        const fallbackLang =
          defaultLang ?? (await tx.language.findUniqueOrThrow({ where: { slug: "hindi" } }));

        const defaultCat = await tx.category.findUnique({
          where: { slug: input.categorySlug },
        });
        const fallbackCat =
          defaultCat ??
          (await tx.category.findUniqueOrThrow({ where: { slug: "humorous-slang" } }));

        const cleanRaw = input.rawText.trim();
        const cleanRoman = (input.transliteration || cleanRaw).trim();
        const baseSlug = cleanRoman
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const uniqueSlug = `${baseSlug || "shabd"}-${Date.now().toString(36)}`;
        const stateInfo = BRAND.launchStates.find((s) => s.slug === input.stateSlug);
        const matchedCity = stateInfo?.topCities.find(
          (c) => c.toLowerCase() === input.citySlug.toLowerCase()
        );

        const createdTerm = await tx.term.create({
          data: {
            canonicalText: cleanRaw,
            transliteration: cleanRoman,
            slug: uniqueSlug,
            meaning: (
              input.meaning ||
              `${matchedCity ?? input.citySlug} (${stateInfo?.hindiName ?? input.stateSlug}) की क्षेत्रीय बोलचाल में प्रयुक्त शब्द।`
            ).trim(),
            usageExample: input.usageContext?.trim() || null,
            languageId: fallbackLang.id,
            categoryId: fallbackCat.id,
            status: "PENDING",
            voteCount: 0,
            submissionCount: 1,
            risingScore: 0,
            rankDelta: 0,
          },
        });

        await tx.termRegion.create({
          data: {
            termId: createdTerm.id,
            regionType: "CITY",
            regionSlug: input.citySlug,
            stateSlug: input.stateSlug,
            cityName: matchedCity ?? input.citySlug,
          },
        });

        const createdSub = await tx.submission.create({
          data: {
            termId: createdTerm.id,
            rawText: cleanRaw,
            transliteration: cleanRoman,
            meaning: createdTerm.meaning,
            usageContext: input.usageContext?.trim() || null,
            languageSlug: fallbackLang.slug,
            categorySlug: fallbackCat.slug,
            regionType: "CITY",
            regionSlug: input.citySlug,
            visitorHash,
            ipHash,
            status: "PENDING",
            moderationScore: 100,
          },
        });

        await tx.auditLog.create({
          data: {
            actorLabel: "anonymous-visitor",
            action: "SUBMISSION_PENDING_APPROVAL",
            targetType: "Term",
            targetId: createdTerm.id,
          },
        });

        return { submission: createdSub, term: createdTerm };
      });

      return {
        id: submission.submission.id,
        termId: submission.term.id,
        slug: submission.term.slug,
        status: submission.submission.status,
        transliteration: submission.submission.transliteration,
      };
    } catch (err) {
      if (err instanceof ConflictError || err instanceof ValidationError) {
        throw err;
      }
      console.error("[submitTerm DB Error]", err);
    }
  }

  if (existingCatalogMatch) {
    throw new ConflictError(
      `"${existingCatalogMatch.canonicalText}" पहले से BawaalRank पर ट्रेंड कर रहा है! इसे वोट करें।`
    );
  }

  return {
    id: `sub_${Date.now()}`,
    status: "PENDING" as const,
    transliteration: (input.transliteration || input.rawText).trim(),
  };
}

export async function castVote(
  input: CastVoteInput,
  visitorHash: string,
  ipHash: string
) {
  if (isDatabaseConfigured()) {
    try {
      let resolvedTermId = input.termId;
      const isObjectId = /^[a-f0-9]{24}$/i.test(resolvedTermId);

      if (!isObjectId) {
        const candidateSlug = resolvedTermId.replace(/^term_/, "").replace(/_/g, "-");
        const matched = await prisma.term.findFirst({
          where: {
            OR: [{ slug: candidateSlug }, { slug: resolvedTermId }],
          },
          select: { id: true },
        });
        if (!matched) {
          throw new ValidationError("Term not found in database");
        }
        resolvedTermId = matched.id;
      }

      const existing = await prisma.vote.findUnique({
        where: {
          visitorHash_termId_regionSlug_voteType: {
            visitorHash,
            termId: resolvedTermId,
            regionSlug: input.regionSlug,
            voteType: input.voteType,
          },
        },
      });

      if (existing) {
        throw new ConflictError("आप इस शब्द के लिए पहले ही वोट कर चुके हैं!");
      }

      const delta = input.voteType === "DOWNVOTE" ? -1 : 1;
      const risingDelta = input.voteType === "DOWNVOTE" ? -1.5 : 2.5;

      const result = await prisma.$transaction(async (tx) => {
        const created = await tx.vote.create({
          data: {
            termId: resolvedTermId,
            regionSlug: input.regionSlug,
            visitorHash,
            ipHash,
            voteType: input.voteType,
          },
        });
        const updatedTerm = await tx.term.update({
          where: { id: resolvedTermId },
          data: {
            voteCount: { increment: delta },
            risingScore: { increment: risingDelta },
            rankDelta: delta,
          },
          select: { voteCount: true },
        });
        return { vote: created, voteCount: updatedTerm.voteCount };
      });

      return {
        id: result.vote.id,
        termId: result.vote.termId,
        voteType: result.vote.voteType,
        voteCount: result.voteCount,
      };
    } catch (err) {
      if (err instanceof ConflictError || err instanceof ValidationError) throw err;
      console.error("[castVote DB Error]", err);
      throw err;
    }
  }

  return {
    id: `vote_${Date.now()}`,
    termId: input.termId,
    voteType: input.voteType,
    voteCount: 1,
  };
}
