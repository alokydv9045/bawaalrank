import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "रैंकिंग मेथडोलॉजी — BawaalRank स्कोर कैसे काम करता है",
  description: BRAND.copy.disclaimer,
  alternates: { canonical: "/methodology" },
};

export default function MethodologyPage() {
  return (
    <PageShell>
      <div className="max-w-3xl mx-auto bawaal-card rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-[#B45309]" />
          <h1 className="font-display text-3xl font-extrabold text-[#09090B]">
            Ranking Methodology
          </h1>
        </div>
        <p className="text-sm text-[#27272A] leading-relaxed">{BRAND.copy.disclaimer}</p>

        <div className="p-5 rounded-xl bg-[#FEF3C7] border-2 border-[#09090B] space-y-2">
          <p className="font-mono text-xs font-bold uppercase text-[#B45309]">
            Rising Trends Formula (v1)
          </p>
          <p className="font-mono text-lg font-extrabold text-[#09090B]">
            P = 0.40V + 0.25S + 0.20G + 0.15C
          </p>
          <p className="text-xs text-[#27272A]">
            V: Normalized unique votes • S: Unique submissions • G: Engagement growth • C:
            Regional sample confidence. Suspicious burst votes are excluded automatically.
          </p>
        </div>

        <div className="space-y-2 text-sm text-[#27272A]">
          <h2 className="font-display text-xl font-extrabold text-[#09090B]">
            3 Separate Leaderboards
          </h2>
          <p>
            To keep rankings transparent and resistant to manipulation, BawaalRank publishes
            three separate tracks: <strong>Rising Trends</strong>, <strong>Most Voted</strong>,
            and <strong>Most Submitted</strong>.
          </p>
        </div>
      </div>
    </PageShell>
  );
}
