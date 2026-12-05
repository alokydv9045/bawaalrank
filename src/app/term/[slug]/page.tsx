import type { Metadata } from "next";
import { ArrowLeft, MapPin, Share2, Sparkles } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { INITIAL_TERMS, type CatalogTerm } from "@/features/terms/data/catalog";
import { prisma } from "@/lib/prisma";

async function findTermBySlug(slug: string): Promise<CatalogTerm | null> {
  if (process.env.DATABASE_URL) {
    try {
      const dbTerm = await prisma.term.findUnique({
        where: { slug },
        include: { language: true, category: true, regions: true },
      });
      if (dbTerm) {
        const primaryRegion = dbTerm.regions[0];
        return {
          id: dbTerm.id,
          canonicalText: dbTerm.canonicalText,
          transliteration: dbTerm.transliteration,
          slug: dbTerm.slug,
          meaning: dbTerm.meaning,
          usageExample: dbTerm.usageExample ?? "",
          languageSlug: dbTerm.language.slug,
          languageName: dbTerm.language.native,
          categorySlug: dbTerm.category.slug,
          categoryName: dbTerm.category.name,
          stateSlug: primaryRegion?.stateSlug ?? "uttar-pradesh",
          citySlug: primaryRegion?.regionSlug ?? "lucknow",
          cityName: primaryRegion?.cityName || primaryRegion?.regionSlug || "लखनऊ",
          isAdult18Plus: false,
          votes: dbTerm.voteCount,
          submissions: dbTerm.submissionCount,
          risingScore: dbTerm.risingScore,
          rankDelta: dbTerm.rankDelta,
        };
      }
    } catch {
      // Fallback to static catalog
    }
  }
  return INITIAL_TERMS.find((t) => t.slug === slug) ?? null;
}

export function generateStaticParams() {
  return INITIAL_TERMS.slice(0, 30).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const term = await findTermBySlug(slug);
  if (!term) return { title: "Term Not Found" };

  const ogUrl = `/api/v1/og?word=${encodeURIComponent(term.transliteration)}&native=${encodeURIComponent(term.canonicalText)}&region=${encodeURIComponent(term.cityName)}`;
  return {
    title: `${term.canonicalText} (${term.transliteration}) — अर्थ, उदाहरण और रैंक`,
    description: term.meaning,
    alternates: {
      canonical: `/term/${term.slug}`,
    },
    openGraph: {
      title: `${term.canonicalText} (${term.transliteration}) | BawaalRank`,
      description: term.meaning,
      images: [ogUrl],
    },
    twitter: {
      card: "summary_large_image",
      title: `${term.canonicalText} (${term.transliteration}) | BawaalRank`,
      description: term.meaning,
      images: [ogUrl],
    },
  };
}

async function TermDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const term = await findTermBySlug(slug);
  if (!term) notFound();

  const ogPreview = `/api/v1/og?word=${encodeURIComponent(term.transliteration)}&native=${encodeURIComponent(term.canonicalText)}&region=${encodeURIComponent(term.cityName)}`;
  const definedTermJsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: `${term.canonicalText} (${term.transliteration})`,
    description: term.meaning,
    inDefinedTermSet: `${term.languageName} — ${term.cityName}`,
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Leaderboards", item: "/leaderboards" },
      {
        "@type": "ListItem",
        position: 3,
        name: `${term.canonicalText} (${term.transliteration})`,
        item: `/term/${term.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(definedTermJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/leaderboards"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#09090B] hover:text-[#B45309]"
        >
          <ArrowLeft className="w-4 h-4" />
          लीडरबोर्ड पर वापस जाएँ
        </Link>

        <div className="bawaal-card rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-[#F59E0B] border border-[#09090B] text-[#09090B]">
                {term.languageName}
              </span>
              <span className="font-mono text-xs font-bold px-3 py-1 rounded-lg bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
                {term.categoryName}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#52525B]">
              <MapPin className="w-3.5 h-3.5 text-[#B45309]" />
              {term.cityName}
            </span>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#09090B]">
                {term.canonicalText}
              </h1>
              <p className="text-xl font-bold text-[#B45309] mt-1">({term.transliteration})</p>
            </div>
            <SpeakButton
              text={term.canonicalText}
              fallbackText={term.transliteration}
              size="md"
              label="सुनें (Listen)"
            />
          </div>

          <div className="space-y-2">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#52525B]">
              अर्थ (Meaning)
            </h2>
            <p className="text-base font-medium text-[#09090B] leading-relaxed">{term.meaning}</p>
          </div>

          {term.usageExample && (
            <div className="p-4 rounded-xl bg-[#FEF3C7] border-2 border-[#09090B] space-y-1">
              <span className="font-mono text-[11px] font-bold uppercase text-[#B45309] flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                बोलचाल में उदाहरण
              </span>
              <p className="text-sm font-bold text-[#09090B]">&ldquo;{term.usageExample}&rdquo;</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2">
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFBEB] border border-[#09090B]/30">
              <p className="font-mono text-[10px] sm:text-[11px] font-bold text-[#52525B] uppercase">वोट</p>
              <p className="font-mono text-base sm:text-xl font-extrabold text-[#09090B]">{term.votes}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFBEB] border border-[#09090B]/30">
              <p className="font-mono text-[10px] sm:text-[11px] font-bold text-[#52525B] uppercase">सबमिशन</p>
              <p className="font-mono text-base sm:text-xl font-extrabold text-[#09090B]">{term.submissions}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-xl bg-[#FFFBEB] border border-[#09090B]/30">
              <p className="font-mono text-[10px] sm:text-[11px] font-bold text-[#52525B] uppercase">स्कोर</p>
              <p className="font-mono text-base sm:text-xl font-extrabold text-[#09090B]">{term.risingScore}</p>
            </div>
          </div>

          <div className="pt-4 border-t-2 border-[#09090B] flex flex-wrap items-center justify-between gap-3">
            <a
              href={ogPreview}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#09090B] text-[#FBBF24] text-xs font-bold hover:bg-[#27272A] transition"
            >
              <Share2 className="w-4 h-4" />
              BawaalRank शेयर कार्ड खोलें
            </a>
            <Link
              href="/submit"
              className="text-xs font-bold text-[#09090B] underline decoration-[#F59E0B] decoration-2 underline-offset-4"
            >
              कोई नया शब्द जानते हैं? जोड़ें →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default function TermDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <PageShell>
      <Suspense
        fallback={
          <div className="max-w-3xl mx-auto h-72 rounded-2xl bg-[#FEF3C7] border-2 border-[#09090B]/20 animate-pulse" />
        }
      >
        <TermDetailContent params={params} />
      </Suspense>
    </PageShell>
  );
}
