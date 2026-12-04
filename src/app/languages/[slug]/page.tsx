import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { BRAND } from "@/config/brand";
import { INITIAL_TERMS } from "@/features/terms/data/catalog";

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

export default async function LanguageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const language = BRAND.languages.find((l) => l.slug === slug);
  if (!language) notFound();

  const terms = INITIAL_TERMS.filter((t) => t.languageSlug === slug);

  return (
    <PageShell>
      <div className="space-y-8">
        <div className="space-y-2">
          <span className="font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
            Dialect Explorer
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#09090B]">
            {language.name} ({language.native})
          </h1>
          <p className="text-sm text-[#27272A]">
            Regional vocabulary and trending expressions categorized under {language.name}.
          </p>
        </div>

        {terms.length === 0 ? (
          <div className="bawaal-card rounded-2xl p-8 text-center space-y-4">
            <p className="font-bold text-[#09090B]">{BRAND.copy.emptyRegion}</p>
            <Link
              href="/submit"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B]"
            >
              Submit First {language.name} Word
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
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-extrabold text-[#09090B]">
                    {t.canonicalText}{" "}
                    <span className="text-base font-bold text-[#B45309]">
                      ({t.transliteration})
                    </span>
                  </h2>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B]">
                    {t.cityName}
                  </span>
                </div>
                <p className="text-sm text-[#27272A]">{t.meaning}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
