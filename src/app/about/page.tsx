import type { Metadata } from "next";
import { Flame } from "lucide-react";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "BawaalRank के बारे में — पूरे भारत का देसी स्लैंग मीटर",
  description: BRAND.description,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <PageShell>
      <div className="max-w-3xl mx-auto bawaal-card rounded-2xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center gap-2.5">
          <Flame className="w-6 h-6 text-[#B45309] fill-[#F59E0B]" />
          <h1 className="font-display text-3xl font-extrabold text-[#09090B]">
            About {BRAND.name}
          </h1>
        </div>
        <p className="text-base text-[#27272A] leading-relaxed">{BRAND.description}</p>
        <p className="text-sm text-[#27272A] leading-relaxed">
          Built with a <strong>zero-authentication, privacy-first</strong> architecture: no
          signups, no passwords, and no personal profiles. Anti-spam and duplicate vote
          protection run on ephemeral HMAC-signed visitor tokens.
        </p>
        <div className="pt-2">
          <Link
            href="/submit"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#F59E0B] text-[#09090B] font-extrabold text-sm border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B]"
          >
            Contribute a Regional Word →
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
