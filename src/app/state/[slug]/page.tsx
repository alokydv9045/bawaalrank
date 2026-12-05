import type { Metadata } from "next";
import { ArrowLeft, MapPin, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { INDIA_STATES } from "@/config/india-states";
import { INITIAL_TERMS, type CatalogTerm } from "@/features/terms/data/catalog";
import { prisma } from "@/lib/prisma";

export function generateStaticParams() {
  return INDIA_STATES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const state = INDIA_STATES.find((s) => s.slug === slug);
  if (!state) return { title: "State Not Found" };

  const title = `${state.hindiName} (${state.name}) की टॉप गालियाँ व देसी स्लैंग`;
  const description = `${state.hindiName} (${state.topCities.join(", ")}) में सबसे ज़्यादा बोले जाने वाले देसी शब्द, स्लैंग और गालियों की लाइव रैंकिंग देखें।`;
  const ogUrl = `/api/v1/og?word=${encodeURIComponent(state.name)}&native=${encodeURIComponent(state.hindiName)}&region=${encodeURIComponent(state.topCities[0] ?? state.name)}`;

  return {
    title,
    description,
    keywords: [
      `${state.name} slang`,
      `${state.hindiName} गाली`,
      `${state.name} desi words`,
      ...state.topCities.map((c) => `${c} slang`),
    ],
    alternates: {
      canonical: `/state/${state.slug}`,
    },
    openGraph: {
      title: `${title} | BawaalRank`,
      description,
      images: [ogUrl],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | BawaalRank`,
      description,
      images: [ogUrl],
    },
  };
}

async function getStateTerms(stateSlug: string): Promise<CatalogTerm[]> {
  if (process.env.DATABASE_URL) {
    try {
      const dbTerms = await prisma.term.findMany({
        where: {
          status: "APPROVED",
          regions: { some: { stateSlug } },
        },
        include: { language: true, category: true, regions: true },
        orderBy: { voteCount: "desc" },
        take: 100,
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
            stateSlug,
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
  return INITIAL_TERMS.filter((t) => t.stateSlug === stateSlug).sort(
    (a, b) => b.votes - a.votes
  );
}

async function StateDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const state = INDIA_STATES.find((s) => s.slug === slug);
  if (!state) notFound();

  const terms = await getStateTerms(state.slug);
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "/" },
      { "@type": "ListItem", position: 2, name: "Explore India", item: "/explore" },
      {
        "@type": "ListItem",
        position: 3,
        name: `${state.hindiName} (${state.name})`,
        item: `/state/${state.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="space-y-8">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#09090B] hover:text-[#B45309]"
        >
          <ArrowLeft className="w-4 h-4" />
          सभी राज्य देखें
        </Link>

        <div className="bawaal-card rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs font-extrabold px-3 py-1 rounded-lg bg-[#F59E0B] border-2 border-[#09090B] text-[#09090B]">
              {state.code} • {state.zone.toUpperCase()} INDIA
            </span>
            <span className="font-mono text-xs font-bold text-[#52525B]">
              {terms.length} शब्द दर्ज
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#09090B]">
            {state.hindiName} ({state.name}) की टॉप गालियाँ व स्लैंग
          </h1>
          <p className="text-sm text-[#27272A]">
            प्रमुख शहर: {state.topCities.join(" • ")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {terms.map((term, idx) => (
            <Link
              key={term.id}
              href={`/term/${term.slug}`}
              className="bawaal-card rounded-2xl p-5 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-[#F59E0B] border border-[#09090B]">
                    #{idx + 1}
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-[#09090B]">
                    {term.canonicalText}{" "}
                    <span className="text-sm font-bold text-[#52525B]">
                      ({term.transliteration})
                    </span>
                  </h2>
                </div>
                <p className="text-xs text-[#27272A]">{term.meaning}</p>
                <p className="font-mono text-[11px] text-[#B45309] flex items-center gap-1 pt-1">
                  <MapPin className="w-3 h-3" />
                  {term.cityName} • {term.languageName}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <SpeakButton text={term.canonicalText} fallbackText={term.transliteration} />
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#FEF3C7] border border-[#09090B]">
                  <ThumbsUp className="w-3 h-3" />
                  {term.votes}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export default function StateDetailPage({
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
        <StateDetailContent params={params} />
      </Suspense>
    </PageShell>
  );
}
