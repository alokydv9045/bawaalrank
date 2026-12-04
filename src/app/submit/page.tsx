"use client";

import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Flame, Loader2, MapPin, Send, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/PageShell";
import { BRAND } from "@/config/brand";

export default function SubmitWordPage() {
  const [rawText, setRawText] = useState("");
  const [stateSlug, setStateSlug] = useState<string>("uttar-pradesh");
  const [citySlug, setCitySlug] = useState("lucknow");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedTerm, setSubmittedTerm] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const selectedState =
    BRAND.launchStates.find((s) => s.slug === stateSlug) ?? BRAND.launchStates[0];

  const handleStateChange = (nextState: string) => {
    setStateSlug(nextState);
    const st = BRAND.launchStates.find((s) => s.slug === nextState);
    if (st?.topCities[0]) {
      setCitySlug(st.topCities[0].toLowerCase());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/v1/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText,
          stateSlug,
          citySlug,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "सबमिट नहीं हो सका। कृपया नाम जाँचें।");
        toast.error(json.message || "सबमिशन विफल");
        return;
      }

      setSubmittedTerm(rawText.trim());
      toast.success("शब्द एडमिन अप्रूवल के लिए भेज दिया गया है!");
      setRawText("");
      await queryClient.invalidateQueries({ queryKey: ["leaderboards"] });
      await queryClient.invalidateQueries({ queryKey: ["home-top-terms"] });
      await queryClient.invalidateQueries({ queryKey: ["explore-india"] });
      await queryClient.invalidateQueries({ queryKey: ["live-pulse"] });
    } catch {
      setErrorMsg("नेटवर्क समस्या। कृपया दोबारा प्रयास करें।");
      toast.error("नेटवर्क त्रुटि");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <div className="max-w-xl mx-auto space-y-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] border border-[#09090B] text-[#09090B]">
            <Flame className="w-3.5 h-3.5 text-[#B45309]" />
            सिर्फ 2 स्टेप • बिना लॉगिन
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#09090B]">
            नया शब्द / गाली जोड़ें
          </h1>
          <p className="text-sm text-[#27272A]">
            बस शब्द का नाम लिखें और चुनें कि वह किस जगह बोला जाता है।
          </p>
        </div>

        {submittedTerm ? (
          <div className="bawaal-card rounded-2xl p-8 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-xl bg-[#F59E0B] border-2 border-[#09090B] flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-[#09090B]" />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#09090B]">
              &ldquo;{submittedTerm}&rdquo; अप्रूवल के लिए भेजा गया!
            </h2>
            <p className="text-sm text-[#27272A]">
              एडमिन पैनल से अप्रूव होते ही यह लाइव रैंकिंग और लीडरबोर्ड पर दिखने लगेगा।
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSubmittedTerm(null)}
                className="px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#09090B] font-bold text-sm border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] cursor-pointer"
              >
                एक और शब्द जोड़ें
              </button>
              <Link
                href="/leaderboards"
                className="px-5 py-2.5 rounded-xl bg-white text-[#09090B] font-bold text-sm border-2 border-[#09090B]"
              >
                लीडरबोर्ड देखें
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bawaal-card rounded-2xl p-6 sm:p-8 space-y-5">
            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-[#FEE2E2] border-2 border-[#DC2626] text-sm font-semibold text-[#09090B]">
                {errorMsg}
              </div>
            )}

            <label className="space-y-1.5 block">
              <span className="text-xs font-mono font-bold uppercase text-[#09090B]">
                1. गाली / शब्द का नाम *
              </span>
              <input
                required
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="जैसे: भौकाल, बकलोल, गर्दा..."
                className="w-full px-4 py-3 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-base font-bold text-[#09090B] focus:outline-none focus:bg-white"
              />
            </label>

            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase text-[#09090B] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B45309]" />
                2. किस जगह दी जाती है? *
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <select
                  value={stateSlug}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
                >
                  {BRAND.launchStates.map((st) => (
                    <option key={st.slug} value={st.slug}>
                      {st.hindiName} ({st.name})
                    </option>
                  ))}
                </select>

                <select
                  value={citySlug}
                  onChange={(e) => setCitySlug(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFFBEB] border-2 border-[#09090B] text-sm font-bold text-[#09090B]"
                >
                  {selectedState.topCities.map((city) => (
                    <option key={city} value={city.toLowerCase()}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#52525B] bg-[#FEF3C7] p-3 rounded-xl border border-[#09090B]/20">
              <ShieldCheck className="w-4 h-4 text-[#09090B] shrink-0" />
              <span>
                जाति/धर्म सूचक शब्द, फ़ोन नंबर या किसी असली व्यक्ति पर धमकी सख़्त मना है।
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B] shadow-[4px_4px_0px_#09090B] hover:bg-[#FBBF24] disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  जुड़ रहा है...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  BawaalRank पर जोड़ें
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </PageShell>
  );
}
