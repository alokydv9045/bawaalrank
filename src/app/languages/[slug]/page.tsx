import type { Metadata } from "next";
import { ThumbsUp } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { BRAND } from "@/config/brand";
import { INITIAL_TERMS, type CatalogTerm } from "@/features/terms/data/catalog";
import { prisma } from "@/lib/prisma";

export function generateStaticParams() {
  return BRAND.languages.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const language = BRAND.languages.find((l) => l.slug === slug);
  if (!language) return { title: "Language Not Found" };

  return {
    title: `${language.native} (${language.name}) देसी स्लैंग और शब्दावली`,
    description: `${language.native} (${language.name}) में सबसे ज़्यादा बोले जाने वाले क्षेत्रीय स्लैंग, मुहावरे और बोलचाल के शब्द देखें।`,
    alternates: { canonical: `/languages/${language.slug}` },
  };
}

async function getLanguageTerms(languageSlug: string): Promise<CatalogTerm[]> {
  if (process.env.DATABASE_URL) {
    try {
      const dbTerms = await prisma.term.findMany({
        where: { status: "APPROVED", language: { slug: languageSlug } },
        include: { language: true, category: true, regions: true },
        orderBy: { voteCount: "desc" },
        take: 150,
      });
      if (dbTerms.length > 0) {
        return dbTerms.map((t) => {
          const region = t.regions[0];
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
            stateSlug: region?.stateSlug ?? "uttar-pradesh",
            citySlug: region?.regionSlug ?? "",
            cityName: region?.cityName || region?.regionSlug || "",
            isAdult18Plus: false,
            votes: t.voteCount,
            submissions: t.submissionCount,
            risingScore: t.risingScore,
            rankDelta: t.rankDelta,
          };
        });
      }
    } catch {
      // Fallback to static catalog
    }
  }
  return INITIAL_TERMS.filter((t) => t.languageSlug === languageSlug).sort(
    (a, b) => b.votes - a.votes
  );
}

async function LanguageDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const language = BRAND.languages.find((l) => l.slug === slug);
  if (!language) notFound();

  const terms = await getLanguageTerms(slug);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <span className="font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
          Dialect Explorer
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#09090B]">
          {language.native} ({language.name})
        </h1>
        <p className="text-sm text-[#27272A]">
          {language.native} बोली में लाइव वोटिंग के आधार पर लोकप्रिय शब्द।
        </p>
      </div>

      {terms.length === 0 ? (
        <div className="bawaal-card rounded-2xl p-8 text-center space-y-4">
          <p className="font-bold text-[#09090B]">{BRAND.copy.emptyRegion}</p>
          <Link
            href="/submit"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B]"
          >
            पहला {language.native} शब्द जोड़ें
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {terms.map((t) => (
            <Link
              key={t.id}
              href={`/term/${t.slug}`}
              className="bawaal-card rounded-2xl p-5 space-y-2 block"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-extrabold text-[#09090B]">
                  {t.canonicalText}{" "}
                  <span className="text-base font-bold text-[#B45309]">
                    ({t.transliteration})
                  </span>
                </h2>
                <div className="flex items-center gap-2 shrink-0">
                  <SpeakButton text={t.canonicalText} fallbackText={t.transliteration} />
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B]">
                    <ThumbsUp className="w-3 h-3" />
                    {t.votes}
                  </span>
                </div>
              </div>
              <p className="text-sm text-[#27272A]">{t.meaning}</p>
              <p className="font-mono text-xs text-[#52525B]">{t.cityName}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function LanguageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PageShell>
      <Suspense
        fallback={
          <div className="h-64 rounded-2xl bg-[#FEF3C7] border-2 border-[#09090B]/20 animate-pulse" />
        }
      >
        <LanguageDetailContent params={params} />
      </Suspense>
    </PageShell>
  );
}
