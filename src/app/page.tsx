"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftRight,
  ArrowUpRight,
  Flame,
  Laugh,
  MapPin,
  Search,
  Sparkles,
  Swords,
  ThumbsUp,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CommandSearch } from "@/components/shared/CommandSearch";
import { LivePulseBar } from "@/components/shared/LivePulseBar";
import { SpeakButton } from "@/components/shared/SpeakButton";
import { BRAND } from "@/config/brand";
import { FUN_POLICY_HINDI, INITIAL_TERMS, type CatalogTerm } from "@/features/terms/data/catalog";

const FALLBACK_HOME_TERMS = [...INITIAL_TERMS]
  .sort((a, b) => b.votes - a.votes)
  .slice(0, 6);

export default function HomePage() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const queryClient = useQueryClient();

  const { data: liveTop, isLoading } = useQuery({
    queryKey: ["home-top-terms"],
    queryFn: async () => {
      const res = await fetch("/api/v1/leaderboards?track=most-voted&limit=10");
      if (!res.ok) throw new Error("Failed");
      return res.json() as Promise<{ success: boolean; data: CatalogTerm[] }>;
    },
    refetchInterval: 3000,
    refetchOnWindowFocus: true,
  });

  const topTerms = liveTop?.data?.length ? liveTop.data : FALLBACK_HOME_TERMS;

  const handleQuickVote = async (termId: string, label: string, citySlug: string) => {
    if (votedIds[termId]) {
      toast.info(`${label} के लिए आपका वोट पहले से दर्ज है!`);
      return;
    }

    setVotedIds((prev) => ({ ...prev, [termId]: true }));
    queryClient.setQueryData<{ success: boolean; data: CatalogTerm[] }>(
      ["home-top-terms"],
      (old) => {
        if (!old?.data) return old;
        const next = old.data
          .map((t) => (t.id === termId ? { ...t, votes: t.votes + 1 } : t))
          .sort((a, b) => b.votes - a.votes);
        return { ...old, data: next };
      }
    );

    try {
      const res = await fetch("/api/v1/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ termId, regionSlug: citySlug, voteType: "UPVOTE" }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.info(json.message || "वोट पहले से दर्ज है");
      } else {
        toast.success(`${label} को आपका बवाल वोट मिला!`);
      }
      await queryClient.invalidateQueries({ queryKey: ["home-top-terms"] });
      await queryClient.invalidateQueries({ queryKey: ["leaderboards"] });
      await queryClient.invalidateQueries({ queryKey: ["live-pulse"] });
    } catch {
      toast.error("वोट दर्ज नहीं हो सका");
      await queryClient.invalidateQueries({ queryKey: ["home-top-terms"] });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />

      {/* Rising Clean Desi Terms Marquee */}
      <div className="w-full bg-[#F59E0B] border-b-2 border-[#09090B] py-2 overflow-hidden">
        <div className="animate-bawaal-marquee flex items-center gap-8 text-xs font-mono font-bold uppercase tracking-wider text-[#09090B]">
          {[...topTerms, ...topTerms].map((item, idx) => (
            <span key={`${item.slug}-${idx}`} className="inline-flex items-center gap-2 shrink-0">
              <Flame className="w-3.5 h-3.5 fill-[#09090B]" />
              <span>{item.canonicalText}</span>
              <span className="opacity-75">({item.transliteration})</span>
              <span className="px-1.5 py-0.5 rounded bg-[#09090B] text-[#FBBF24]">
                +{Math.max(item.rankDelta, 1)}▲
              </span>
            </span>
          ))}
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-10 pb-24 md:pb-10 space-y-10 sm:space-y-14">
        {/* Hero Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] border-2 border-[#09090B] text-xs font-mono font-bold uppercase tracking-wider text-[#09090B]">
                <Sparkles className="w-3.5 h-3.5 text-[#B45309]" />
                No Login • केवल मनोरंजन के लिए • पूरा भारत LIVE
              </div>
              <LivePulseBar page="/" />
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#09090B] leading-[1.14]">
              आपके शहर या जगह की{" "}
              <span className="inline-block bg-[#F59E0B] px-2.5 py-0.5 rounded-lg border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B]">
                टॉप लेवल गाली
              </span>{" "}
              कौन-सी है?
            </h1>

            <p className="text-base sm:text-lg text-[#27272A] max-w-xl leading-relaxed">
              जानिए पूरे भारत (दिल्ली, यूपी, बिहार, महाराष्ट्र, राजस्थान, पंजाब, बंगाल, साउथ) में आज
              कौन-से देसी शब्द सबसे ज़्यादा ट्रेंड कर रहे हैं। वोट करें, शहरों की तुलना करें और बिना
              लॉगिन के नया शब्द जोड़ें।
            </p>

            {/* Search & Primary CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex-1 flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border-2 border-[#09090B] shadow-[4px_4px_0px_#09090B] text-left text-sm font-medium text-[#52525B] hover:bg-[#FEF3C7] transition cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Search className="w-4 h-4 text-[#09090B]" />
                  शब्द या शहर खोजें... (भौकाल, बकलोल, गर्दा)
                </span>
                <kbd className="font-mono text-xs px-2 py-0.5 rounded bg-[#FEF3C7] text-[#09090B] border border-[#09090B]/30">
                  ⌘K
                </kbd>
              </button>

              <Link
                href="/battle"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B] shadow-[4px_4px_0px_#09090B] hover:bg-[#FBBF24] transition shrink-0"
              >
                <Swords className="w-4 h-4" />
                बवाल बैटल खेलें
              </Link>
            </div>
          </motion.div>

          {/* Today's Clean Top BawaalRank Card (No 18+ badges) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-5 bawaal-card rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b-2 border-[#09090B] pb-3">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#B45309]" />
                <h2 className="font-display text-lg font-extrabold text-[#09090B]">
                  लाइव लीडरबोर्ड (वोट के हिसाब से)
                </h2>
              </div>
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
                TOP 10 LIVE
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-14 rounded-xl bg-[#FEF3C7] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {topTerms.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FFFBEB] border border-[#09090B]/20 hover:border-[#09090B] transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-sm font-extrabold w-7 h-7 rounded-lg bg-[#F59E0B] border border-[#09090B] flex items-center justify-center text-[#09090B] shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <Link href={`/term/${item.slug}`} className="hover:underline">
                        <p className="font-bold text-sm text-[#09090B] truncate">
                          {item.canonicalText}{" "}
                          <span className="font-normal text-[#52525B]">
                            ({item.transliteration})
                          </span>
                        </p>
                      </Link>
                      <p className="text-xs text-[#52525B] truncate">
                        {item.languageName} • {item.cityName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <SpeakButton text={item.canonicalText} fallbackText={item.transliteration} />
                    <motion.button
                      whileTap={{ scale: 0.92 }}
                      type="button"
                      onClick={() =>
                        handleQuickVote(item.id, item.canonicalText, item.citySlug)
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border border-[#09090B] transition cursor-pointer shrink-0 ${
                        votedIds[item.id]
                          ? "bg-[#09090B] text-[#FBBF24]"
                          : "bg-white text-[#09090B] hover:bg-[#F59E0B]"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {item.votes}
                    </motion.button>
                  </div>
                </div>
              ))}
              </div>
            )}

            <Link
              href="/leaderboards"
              className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-[#09090B] text-[#FBBF24] text-sm font-bold hover:bg-[#27272A] transition"
            >
              पूरा लीडरबोर्ड देखें
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </section>

        {/* Quick Feature Cards: Map, Compare & Battle */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link href="/explore" className="bawaal-card rounded-2xl p-6 space-y-2.5 block">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F59E0B] border-2 border-[#09090B]">
              <MapPin className="w-5 h-5 text-[#09090B]" />
            </span>
            <h3 className="font-display text-xl font-extrabold text-[#09090B]">
              पूरा भारत एक्सप्लोरर
            </h3>
            <p className="text-sm text-[#27272A]">
              सभी 28 राज्यों और केंद्र शासित प्रदेशों के ट्रेंडिंग शब्द देखें।
            </p>
          </Link>

          <Link href="/compare" className="bawaal-card rounded-2xl p-6 space-y-2.5 block">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FEF3C7] border-2 border-[#09090B]">
              <ArrowLeftRight className="w-5 h-5 text-[#09090B]" />
            </span>
            <h3 className="font-display text-xl font-extrabold text-[#09090B]">
              शहर बनाम शहर तुलना
            </h3>
            <p className="text-sm text-[#27272A]">
              बरेली बनाम मुरादाबाद, लखनऊ बनाम कानपुर या पटना बनाम गया की तुलना करें।
            </p>
          </Link>

          <Link href="/battle" className="bawaal-card rounded-2xl p-6 space-y-2.5 block">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#09090B] border-2 border-[#09090B]">
              <Swords className="w-5 h-5 text-[#FBBF24]" />
            </span>
            <h3 className="font-display text-xl font-extrabold text-[#09090B]">
              बवाल बैटल अखाड़ा
            </h3>
            <p className="text-sm text-[#27272A]">
              दो देसी शब्दों में से चुनें किसका असर ज़्यादा दमदार है।
            </p>
          </Link>
        </section>

        {/* Pan-India States Spotlight */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#B45309]">
                Pan-India Coverage
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#09090B]">
                पूरे भारत के प्रमुख राज्य ({BRAND.launchStates.length} राज्य व UT)
              </h2>
            </div>
            <Link
              href="/explore"
              className="text-sm font-bold text-[#09090B] underline decoration-2 decoration-[#F59E0B] underline-offset-4 hover:text-[#B45309]"
            >
              सभी {BRAND.launchStates.length} राज्य देखें →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BRAND.launchStates.slice(0, 6).map((state) => (
              <div key={state.slug} className="bawaal-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <Link href={`/state/${state.slug}`} className="hover:underline">
                    <h3 className="font-display text-2xl font-extrabold text-[#09090B]">
                      {state.hindiName}
                    </h3>
                    <p className="text-sm font-semibold text-[#B45309]">{state.name}</p>
                  </Link>
                  <span className="font-mono text-xs font-extrabold px-3 py-1 rounded-lg bg-[#F59E0B] border-2 border-[#09090B] text-[#09090B]">
                    {state.code}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {state.topCities.map((city) => (
                    <Link
                      key={city}
                      href="/explore"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FEF3C7] border border-[#09090B] text-xs font-bold text-[#09090B] hover:bg-[#F59E0B] transition"
                    >
                      <MapPin className="w-3 h-3" />
                      {city}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Language Explorer Strip */}
        <section className="bawaal-card-amber rounded-2xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold text-[#09090B]">
              प्रमुख क्षेत्रीय बोलियाँ
            </h2>
            <span className="font-mono text-xs font-bold text-[#09090B]">
              देवनागरी + रोमन
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {BRAND.languages.map((lang) => (
              <Link
                key={lang.slug}
                href={`/languages/${lang.slug}`}
                className="px-4 py-2 rounded-xl bg-white border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-sm font-bold text-[#09090B] hover:-translate-y-0.5 transition"
              >
                {lang.native} <span className="text-[#B45309]">({lang.name})</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Just for Fun Policy Banner */}
        <section className="bawaal-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FEF3C7]">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#B45309]">
              <Laugh className="w-4 h-4" />
              {FUN_POLICY_HINDI.badge}
            </span>
            <p className="text-sm font-bold text-[#09090B]">{FUN_POLICY_HINDI.summary}</p>
          </div>
          <Link
            href="/guidelines"
            className="px-4 py-2 rounded-xl bg-[#09090B] text-[#FBBF24] text-xs font-bold shrink-0 text-center"
          >
            पूरी नीति पढ़ें
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
