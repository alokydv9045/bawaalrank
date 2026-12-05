"use client";

import { useQuery } from "@tanstack/react-query";
import { Globe2, MapPin, ThumbsUp } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { LivePulseBar } from "@/components/shared/LivePulseBar";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { BRAND } from "@/config/brand";
import { INDIA_STATES, INDIA_ZONES, type IndiaZone } from "@/config/india-states";
import type { CatalogTerm } from "@/features/terms/data/catalog";

export default function ExploreIndiaPage() {
  const [selectedZone, setSelectedZone] = useState<IndiaZone | "all">("all");
  const [selectedState, setSelectedState] = useState<string>("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");

  const visibleStates =
    selectedZone === "all"
      ? INDIA_STATES
      : INDIA_STATES.filter((s) => s.zone === selectedZone);

  const activeStateObj = INDIA_STATES.find((s) => s.slug === selectedState);

  const { data, isLoading } = useQuery({
    queryKey: ["explore-india", selectedState, selectedCity],
    queryFn: async () => {
      const params = new URLSearchParams({
        track: "most-voted",
        state: selectedState,
        city: selectedCity,
        limit: "200",
      });
      const res = await fetch(`/api/v1/leaderboards?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load region terms");
      return res.json() as Promise<{
        success: boolean;
        data: Array<CatalogTerm & { rank: number }>;
      }>;
    },
    refetchInterval: 3000,
    refetchOnWindowFocus: true,
  });

  return (
    <PageShell>
      <div className="space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
                <Globe2 className="w-3.5 h-3.5 text-[#B45309]" />
                पूरा भारत • सभी 28 राज्य व केंद्र शासित प्रदेश
              </span>
              <LivePulseBar
                region={selectedCity !== "all" ? selectedCity : selectedState}
                page="/explore"
              />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#09090B]">
              पूरे भारत का देसी स्लैंग एक्सप्लोरर
            </h1>
            <p className="text-sm text-[#27272A]">
              ज़ोन या राज्य चुनें और जानें देश के हर कोने की टॉप बोलियाँ और शब्द।
            </p>
          </div>
        </div>

        {/* India Zone Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {INDIA_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => {
                setSelectedZone(z.id);
                setSelectedState("all");
                setSelectedCity("all");
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 border-[#09090B] cursor-pointer transition ${
                selectedZone === z.id
                  ? "bg-[#09090B] text-[#FBBF24]"
                  : "bg-white text-[#09090B] hover:bg-[#FEF3C7]"
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Pan-India State Grid */}
          <div className="lg:col-span-7 bawaal-card rounded-2xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-[#09090B]">
              <span>ALL INDIAN STATES &amp; UTS ({visibleStates.length})</span>
              {selectedState !== "all" && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedState("all");
                    setSelectedCity("all");
                  }}
                  className="underline text-[#B45309] cursor-pointer"
                >
                  सभी राज्य दिखाएँ
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pr-1">
              {visibleStates.map((st) => {
                const active = selectedState === st.slug;
                return (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    key={st.slug}
                    type="button"
                    onClick={() => {
                      setSelectedState((prev) => (prev === st.slug ? "all" : st.slug));
                      setSelectedCity("all");
                    }}
                    className={`text-left p-3 rounded-xl border-2 border-[#09090B] transition cursor-pointer ${
                      active
                        ? "bg-[#F59E0B] shadow-[3px_3px_0px_#09090B]"
                        : "bg-[#FFFBEB] hover:bg-[#FEF3C7]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#09090B] text-[#FBBF24]">
                        {st.code}
                      </span>
                      <MapPin className="w-3.5 h-3.5 text-[#09090B]" />
                    </div>
                    <p className="font-bold text-sm text-[#09090B] mt-1.5 truncate">
                      {st.hindiName}
                    </p>
                    <p className="text-[11px] text-[#52525B] truncate">{st.name}</p>
                  </motion.button>
                );
              })}
            </div>

            {/* Dynamic City Chips for Selected State */}
            {activeStateObj && (
              <div className="pt-3 border-t-2 border-[#09090B] space-y-2">
                <p className="font-mono text-xs font-bold text-[#B45309]">
                  {activeStateObj.hindiName} के प्रमुख शहर:
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeStateObj.topCities.map((city) => {
                    const cSlug = city.toLowerCase();
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() =>
                          setSelectedCity((prev) => (prev === cSlug ? "all" : cSlug))
                        }
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border border-[#09090B] cursor-pointer transition ${
                          selectedCity === cSlug
                            ? "bg-[#09090B] text-[#FBBF24]"
                            : "bg-white text-[#09090B] hover:bg-[#F59E0B]"
                        }`}
                      >
                        {city}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Filtered Live Vocabulary Panel */}
          <div className="lg:col-span-5 bawaal-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#09090B] pb-3">
              <h2 className="font-display text-xl font-extrabold text-[#09090B]">
                {selectedCity !== "all"
                  ? `${selectedCity.toUpperCase()} के शब्द`
                  : activeStateObj
                    ? `${activeStateObj.hindiName} के शब्द`
                    : "पूरे भारत के शब्द"}
              </h2>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B]">
                {data?.data.length ?? 0} शब्द
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-16 rounded-xl bg-[#FEF3C7] animate-pulse" />
                ))}
              </div>
            ) : !data || data.data.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-sm font-bold text-[#09090B]">{BRAND.copy.emptyRegion}</p>
                <Link
                  href="/submit"
                  className="inline-block px-4 py-2 rounded-xl bg-[#F59E0B] text-[#09090B] font-bold text-xs border-2 border-[#09090B]"
                >
                  पहला शब्द जोड़ें
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                {data.data.map((term) => (
                  <Link
                    key={term.id}
                    href={`/term/${term.slug}`}
                    className="block p-3.5 rounded-xl bg-[#FFFBEB] border border-[#09090B]/25 hover:border-[#09090B] hover:bg-[#FEF3C7] transition space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-extrabold text-[#09090B]">
                        {term.canonicalText}{" "}
                        <span className="font-sans text-xs font-bold text-[#52525B]">
                          ({term.transliteration})
                        </span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <SpeakButton text={term.canonicalText} fallbackText={term.transliteration} />
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#09090B]">
                          <ThumbsUp className="w-3 h-3" />
                          {term.votes}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-[#27272A] line-clamp-2">{term.meaning}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
