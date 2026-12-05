"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Crown,
  Flame,
  RotateCcw,
  Search,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/PageShell";
import { LivePulseBar } from "@/components/shared/LivePulseBar";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { BRAND } from "@/config/brand";
import { FUN_POLICY_HINDI, type CatalogTerm } from "@/features/terms/data/catalog";

type TrackType = "most-voted" | "rising" | "most-submitted";

interface LeaderboardRow extends CatalogTerm {
  rank: number;
}

const ALL_CITIES = BRAND.launchStates.flatMap((s) => s.topCities);

export default function LeaderboardsPage() {
  const [track, setTrack] = useState<TrackType>("most-voted");
  const [stateFilter, setStateFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(60);
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const queryClient = useQueryClient();

  const queryKey = [
    "leaderboards",
    track,
    stateFilter,
    cityFilter,
    languageFilter,
    query,
    limit,
  ] as const;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const params = new URLSearchParams({
        track,
        state: stateFilter,
        city: cityFilter,
        language: languageFilter,
        q: query,
        limit: String(limit),
      });
      const res = await fetch(`/api/v1/leaderboards?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load leaderboards");
      return res.json() as Promise<{
        success: boolean;
        data: LeaderboardRow[];
        meta: { total: number; reportingPeriod: string };
      }>;
    },
    refetchInterval: 3000,
    refetchOnWindowFocus: true,
  });

  const handleVote = async (item: LeaderboardRow) => {
    if (votedIds[item.id]) {
      toast.info(`${item.transliteration} के लिए आपका वोट पहले से दर्ज है!`);
      return;
    }

    setVotedIds((prev) => ({ ...prev, [item.id]: true }));
    queryClient.setQueryData<{
      success: boolean;
      data: LeaderboardRow[];
      meta: { total: number; reportingPeriod: string };
    }>(queryKey, (old) => {
      if (!old?.data) return old;
      const updated = old.data
        .map((row) =>
          row.id === item.id
            ? { ...row, votes: row.votes + 1, risingScore: row.risingScore + 2.5 }
            : row
        )
        .sort((a, b) => {
          if (track === "most-voted") return b.votes - a.votes;
          if (track === "most-submitted") return b.submissions - a.submissions || b.votes - a.votes;
          return b.risingScore - a.risingScore || b.votes - a.votes;
        })
        .map((row, idx) => ({ ...row, rank: idx + 1 }));
      return { ...old, data: updated };
    });

    try {
      const res = await fetch("/api/v1/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          termId: item.id,
          regionSlug: item.citySlug,
          voteType: "UPVOTE",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.info(json.message || "वोट पहले से दर्ज है");
      } else {
        toast.success(`${item.canonicalText} (${item.transliteration}) को वोट मिला!`);
      }
      await queryClient.invalidateQueries({ queryKey: ["leaderboards"] });
      await queryClient.invalidateQueries({ queryKey: ["home-top-terms"] });
      await queryClient.invalidateQueries({ queryKey: ["live-pulse"] });
    } catch {
      toast.error("वोट दर्ज नहीं हो सका");
      await queryClient.invalidateQueries({ queryKey: ["leaderboards"] });
    }
  };

  const topThree = data?.data.slice(0, 3) ?? [];

  return (
    <PageShell>
      <div className="space-y-8">
        {/* Header + Live Pulse */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
                <Trophy className="w-3.5 h-3.5 text-[#B45309]" />
                All-In वोट आधारित रैंकिंग
              </span>
              <LivePulseBar
                region={cityFilter !== "all" ? cityFilter : stateFilter}
                page="/leaderboards"
              />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#09090B]">
              BawaalRank लीडरबोर्ड
            </h1>
            <p className="text-sm text-[#27272A]">{FUN_POLICY_HINDI.summary}</p>
          </div>

          {/* Track Switcher */}
          <div className="flex flex-wrap sm:inline-flex w-full sm:w-auto p-1 rounded-xl bg-[#FEF3C7] border-2 border-[#09090B] gap-1 self-start lg:self-auto">
            {(
              [
                { id: "most-voted", label: "वोट के हिसाब से" },
                { id: "rising", label: "ट्रेंडिंग" },
                { id: "most-submitted", label: "सबसे ज़्यादा सबमिट" },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTrack(t.id)}
                className={`flex-1 sm:flex-none px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${
                  track === t.id
                    ? "bg-[#09090B] text-[#FBBF24]"
                    : "text-[#09090B] hover:bg-[#F59E0B]/40"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bawaal-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#52525B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="शब्द, शहर या अर्थ खोजें..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-medium text-[#09090B] focus:outline-none"
            />
          </div>

          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setCityFilter("all");
            }}
            className="px-3 py-2 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
          >
            <option value="all">पूरा भारत (सभी राज्य)</option>
            {BRAND.launchStates.map((st) => (
              <option key={st.slug} value={st.slug}>
                {st.hindiName} ({st.name})
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
          >
            <option value="all">सभी शहर</option>
            {(stateFilter === "all"
              ? ALL_CITIES
              : BRAND.launchStates.find((s) => s.slug === stateFilter)?.topCities ?? ALL_CITIES
            ).map((city) => (
              <option key={city} value={city.toLowerCase()}>
                {city}
              </option>
            ))}
          </select>

          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
          >
            <option value="all">सभी बोलियाँ</option>
            {BRAND.languages.map((lang) => (
              <option key={lang.slug} value={lang.slug}>
                {lang.native} ({lang.name})
              </option>
            ))}
          </select>
        </div>

        {/* Top 3 Animated Podium */}
        {!isLoading && !isError && topThree.length >= 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((item, idx) => (
              <motion.div
                key={`podium-${item.id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className={`rounded-2xl p-5 border-2 border-[#09090B] flex flex-col justify-between gap-3 ${
                  idx === 0
                    ? "bg-[#F59E0B] shadow-[6px_6px_0px_#09090B]"
                    : "bg-[#FEF3C7] shadow-[4px_4px_0px_#09090B]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#09090B] text-[#FBBF24]">
                    {idx === 0 && <Crown className="w-3.5 h-3.5" />}#{item.rank}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#09090B]">
                    {item.cityName}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/term/${item.slug}`} className="hover:underline min-w-0">
                      <h2 className="font-display text-2xl font-extrabold text-[#09090B] truncate">
                        {item.canonicalText}
                      </h2>
                    </Link>
                    <SpeakButton text={item.canonicalText} fallbackText={item.transliteration} />
                  </div>
                  <p className="text-xs font-bold text-[#27272A]">
                    {item.transliteration} • {item.languageName}
                  </p>
                  <p className="text-xs text-[#09090B] mt-2 line-clamp-2">{item.meaning}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleVote(item)}
                  className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white text-[#09090B] font-mono text-xs font-extrabold border-2 border-[#09090B] hover:bg-[#FFFBEB] cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  {item.votes} वोट
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-[#FEF3C7] border-2 border-[#09090B]/20 animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="bawaal-card rounded-2xl p-8 text-center space-y-3">
            <p className="font-bold text-[#09090B]">लीडरबोर्ड लोड करने में समस्या आई।</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] text-[#09090B] font-bold text-sm border-2 border-[#09090B] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              दोबारा कोशिश करें
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && data?.data.length === 0 && (
          <div className="bawaal-card rounded-2xl p-10 text-center space-y-4">
            <Flame className="w-8 h-8 text-[#B45309] mx-auto" />
            <h2 className="font-display text-xl font-extrabold text-[#09090B]">
              {BRAND.copy.emptyRegion}
            </h2>
            <Link
              href="/submit"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B]"
            >
              पहला शब्द सबमिट करें
            </Link>
          </div>
        )}

        {/* Full List */}
        {!isLoading && !isError && data && data.data.length > 0 && (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {data.data.map((item, idx) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.2) }}
                    key={item.id}
                    className="bawaal-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F59E0B] border-2 border-[#09090B] flex items-center justify-center shrink-0">
                        <span className="font-mono text-xs sm:text-sm font-extrabold text-[#09090B]">
                          #{item.rank}
                        </span>
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/term/${item.slug}`} className="hover:underline">
                            <h3 className="font-display text-xl font-extrabold text-[#09090B]">
                              {item.canonicalText}{" "}
                              <span className="font-sans text-base font-bold text-[#52525B]">
                                ({item.transliteration})
                              </span>
                            </h3>
                          </Link>
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
                            {item.languageName}
                          </span>
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-[#09090B]/30 text-[#09090B]">
                            {item.cityName}
                          </span>
                        </div>
                        <p className="text-sm text-[#27272A]">{item.meaning}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 sm:gap-3 self-end sm:self-center shrink-0">
                      <SpeakButton text={item.canonicalText} fallbackText={item.transliteration} />
                      {item.rankDelta !== 0 && (
                        <span
                          className={`inline-flex items-center gap-0.5 font-mono text-xs font-bold px-2 py-1 rounded-lg border border-[#09090B] ${
                            item.rankDelta > 0
                              ? "bg-[#FEF3C7] text-[#09090B]"
                              : "bg-[#FEE2E2] text-[#09090B]"
                          }`}
                        >
                          {item.rankDelta > 0 ? (
                            <ArrowUp className="w-3 h-3" />
                          ) : (
                            <ArrowDown className="w-3 h-3" />
                          )}
                          {Math.abs(item.rankDelta)}
                        </span>
                      )}

                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        type="button"
                        onClick={() => handleVote(item)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-sm font-bold border-2 border-[#09090B] transition cursor-pointer ${
                          votedIds[item.id]
                            ? "bg-[#09090B] text-[#FBBF24]"
                            : "bg-[#F59E0B] text-[#09090B] hover:bg-[#FBBF24]"
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        {item.votes}
                      </motion.button>
                    </div>
                  </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}

        {!isLoading && !isError && data && data.meta.total > data.data.length && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setLimit((prev) => prev + 80)}
              className="px-6 py-3 rounded-xl bg-[#09090B] text-[#FBBF24] font-bold text-sm hover:bg-[#27272A] transition cursor-pointer"
            >
              और शब्द देखें ({data.data.length} / {data.meta.total})
            </button>
          </div>
        )}
      </div>
    </PageShell>
  );
}
