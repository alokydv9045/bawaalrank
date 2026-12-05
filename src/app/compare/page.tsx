"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeftRight, MapPin } from "lucide-react";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { BRAND } from "@/config/brand";
import { INITIAL_TERMS, type CatalogTerm } from "@/features/terms/data/catalog";

const ALL_CITIES = BRAND.launchStates.flatMap((s) =>
  s.topCities.map((city) => ({
    name: city,
    slug: city.toLowerCase(),
    state: s.hindiName,
  }))
);

export default function CompareCitiesPage() {
  const [cityA, setCityA] = useState("new delhi");
  const [cityB, setCityB] = useState("mumbai");

  const { data } = useQuery({
    queryKey: ["compare-live-terms"],
    queryFn: async () => {
      const res = await fetch("/api/v1/leaderboards?track=most-voted&limit=650");
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<{ success: boolean; data: CatalogTerm[] }>;
    },
    refetchInterval: 10000,
  });

  const allTerms = data?.data?.length ? data.data : INITIAL_TERMS;

  const getCityStats = (slug: string) => {
    const cityInfo = ALL_CITIES.find((c) => c.slug === slug) ?? ALL_CITIES[0];
    const terms = allTerms.filter((t) => t.citySlug === slug);
    const totalVotes = terms.reduce((acc, t) => acc + t.votes, 0);
    const totalSubmissions = terms.reduce((acc, t) => acc + t.submissions, 0);
    return { cityInfo, terms, totalVotes, totalSubmissions };
  };

  const statsA = getCityStats(cityA);
  const statsB = getCityStats(cityB);

  return (
    <PageShell>
      <div className="space-y-8">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#B45309]" />
            लाइव क्षेत्रीय तुलना
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#09090B]">
            शहर बनाम शहर तुलना
          </h1>
          <p className="text-sm text-[#27272A]">
            भारत के किसी भी दो शहरों के बीच लाइव वोट, सबमिशन और टॉप शब्दों की तुलना करें।
          </p>
        </div>

        <div className="bawaal-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="font-mono text-xs font-bold uppercase text-[#B45309]">शहर A</span>
            <select
              value={cityA}
              onChange={(e) => setCityA(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
            >
              {ALL_CITIES.map((c) => (
                <option key={`a-${c.slug}-${c.state}`} value={c.slug}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 block">
            <span className="font-mono text-xs font-bold uppercase text-[#B45309]">शहर B</span>
            <select
              value={cityB}
              onChange={(e) => setCityB(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
            >
              {ALL_CITIES.map((c) => (
                <option key={`b-${c.slug}-${c.state}`} value={c.slug}>
                  {c.name} ({c.state})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[statsA, statsB].map((stat, idx) => (
            <div key={`${stat.cityInfo.slug}-${idx}`} className="bawaal-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b-2 border-[#09090B] pb-4">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#09090B] flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#B45309]" />
                    {stat.cityInfo.name}
                  </h2>
                  <p className="text-xs font-mono font-bold text-[#52525B]">
                    {stat.cityInfo.state}
                  </p>
                </div>
                <span className="font-mono text-xs font-extrabold px-3 py-1 rounded-lg bg-[#F59E0B] border-2 border-[#09090B] text-[#09090B]">
                  {stat.totalVotes} वोट
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#09090B]">
                  <p className="font-mono text-[11px] font-bold text-[#52525B] uppercase">
                    सबमिशन
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-[#09090B]">
                    {stat.totalSubmissions}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#09090B]">
                  <p className="font-mono text-[11px] font-bold text-[#52525B] uppercase">
                    टॉप शब्द
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-[#09090B]">
                    {stat.terms.length}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-xs font-bold uppercase text-[#B45309]">
                  प्रमुख शब्द
                </p>
                {stat.terms.length === 0 ? (
                  <p className="text-sm text-[#52525B]">{BRAND.copy.emptyRegion}</p>
                ) : (
                  stat.terms.slice(0, 10).map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-xl bg-[#FFFBEB] border border-[#09090B]/20 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-sm text-[#09090B]">
                          {t.canonicalText} ({t.transliteration})
                        </p>
                        <p className="text-xs text-[#52525B]">{t.languageName}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <SpeakButton text={t.canonicalText} fallbackText={t.transliteration} />
                        <span className="font-mono text-xs font-bold text-[#09090B]">
                          {t.votes} वोट
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
