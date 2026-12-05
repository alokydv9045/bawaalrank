"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, Swords, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/PageShell";
import { LivePulseBar } from "@/components/shared/LivePulseBar";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { FUN_POLICY_HINDI, INITIAL_TERMS, type CatalogTerm } from "@/features/terms/data/catalog";

const FALLBACK_POOL = [...INITIAL_TERMS].sort((a, b) => b.votes - a.votes);

export default function BawaalBattlePage() {
  const [pairIndex, setPairIndex] = useState(0);
  const [picked, setPicked] = useState<0 | 1 | null>(null);
  const [streak, setStreak] = useState(0);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["battle-pool"],
    queryFn: async () => {
      const res = await fetch("/api/v1/leaderboards?track=most-voted&limit=60");
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<{ success: boolean; data: CatalogTerm[] }>;
    },
    refetchInterval: 10000,
  });

  const pool = data?.data?.length && data.data.length >= 2 ? data.data : FALLBACK_POOL;
  const termA = pool[(pairIndex * 2) % pool.length];
  const termB = pool[(pairIndex * 2 + 1) % pool.length];

  const votesA = termA.votes + (picked === 0 ? 1 : 0);
  const votesB = termB.votes + (picked === 1 ? 1 : 0);
  const total = Math.max(votesA + votesB, 1);
  const pctA = Math.round((votesA / total) * 100);
  const pctB = 100 - pctA;

  const handlePick = async (side: 0 | 1) => {
    if (picked !== null) {
      toast.info("इस राउंड में आपका वोट दर्ज हो चुका है! अगला मुक़ाबला खेलें।");
      return;
    }
    setPicked(side);
    setStreak((s) => s + 1);
    const chosen = side === 0 ? termA : termB;

    try {
      await fetch("/api/v1/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          termId: chosen.id,
          regionSlug: chosen.citySlug,
          voteType: "UPVOTE",
        }),
      });
      await queryClient.invalidateQueries({ queryKey: ["battle-pool"] });
      await queryClient.invalidateQueries({ queryKey: ["live-pulse"] });
    } catch {
      // Optimistic UI stays smooth
    }

    toast.success(`${chosen.canonicalText} को आपका वोट मिला!`);
  };

  const nextMatchup = () => {
    setPairIndex((prev) => prev + 1);
    setPicked(null);
  };

  return (
    <PageShell>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
              <Swords className="w-3.5 h-3.5 text-[#B45309]" />
              लाइव शब्द बनाम शब्द अखाड़ा
            </span>
            <LivePulseBar page="/battle" />
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#09090B]">
            बवाल बैटल (Bawaal Battle)
          </h1>
          <p className="text-sm text-[#27272A] max-w-xl">{FUN_POLICY_HINDI.summary}</p>

          <span className="font-mono text-xs font-extrabold px-3 py-1.5 rounded-xl bg-[#FEF3C7] border-2 border-[#09090B] text-[#09090B]">
            लगातार वोट स्ट्रीक: {streak}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${termA.id}-${termB.id}`}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className="relative grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
          >
            <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-[#09090B] text-[#FBBF24] border-4 border-[#FFFBEB] font-display font-extrabold text-sm items-center justify-center shadow-lg">
              VS
            </div>

            {[
              { term: termA, side: 0 as const, pct: pctA, count: votesA },
              { term: termB, side: 1 as const, pct: pctB, count: votesB },
            ].map(({ term, side, pct, count }) => {
              const isPicked = picked === side;
              return (
                <motion.div
                  key={term.id}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePick(side)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handlePick(side);
                    }
                  }}
                  className={`text-left rounded-2xl p-5 sm:p-8 border-2 border-[#09090B] transition cursor-pointer flex flex-col justify-between gap-5 sm:gap-6 ${
                    isPicked
                      ? "bg-[#F59E0B] shadow-[6px_6px_0px_#09090B]"
                      : "bg-white shadow-[4px_4px_0px_#09090B] hover:bg-[#FEF3C7]"
                  }`}
                >
                  <div className="space-y-2.5 sm:space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
                        {term.languageName} • {term.cityName}
                      </span>
                      <div className="flex items-center gap-2">
                        <SpeakButton text={term.canonicalText} fallbackText={term.transliteration} />
                        {picked !== null && (
                          <span className="font-mono text-base sm:text-lg font-extrabold text-[#09090B]">
                            {pct}%
                          </span>
                        )}
                      </div>
                    </div>

                    <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#09090B] break-words">
                      {term.canonicalText}
                    </h2>
                    <p className="text-base font-bold text-[#B45309]">({term.transliteration})</p>
                    <p className="text-sm text-[#27272A] leading-relaxed">{term.meaning}</p>
                  </div>

                  <div className="space-y-3">
                    {picked !== null && (
                      <div className="w-full h-3 rounded-full bg-[#FFFBEB] border border-[#09090B] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          className="h-full bg-[#09090B]"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-[#09090B]/20">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-[#09090B]">
                        <ThumbsUp className="w-4 h-4" />
                        {isPicked ? "आपकी पसंद" : "वोट करने के लिए टैप करें"}
                      </span>
                      {picked !== null && (
                        <span className="font-mono text-xs font-bold text-[#09090B]">
                          {count} वोट
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <div className="text-center">
          <button
            type="button"
            onClick={nextMatchup}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#09090B] text-[#FBBF24] font-bold text-sm hover:bg-[#27272A] transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            अगला बवाल मुक़ाबला
          </button>
        </div>
      </div>
    </PageShell>
  );
}
