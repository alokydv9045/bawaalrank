import Link from "next/link";
import { Flame } from "lucide-react";
import { BRAND } from "@/config/brand";

export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-[#09090B] bg-[#FEF3C7] text-[#09090B] pb-16 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#F59E0B] border-2 border-[#09090B] flex items-center justify-center">
              <Flame className="w-4 h-4 text-[#09090B] fill-[#09090B]" />
            </span>
            <span className="font-display text-lg font-extrabold">{BRAND.name}</span>
          </div>
          <p className="text-sm text-[#27272A] max-w-xs">{BRAND.description}</p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#B45309]">
            प्रमुख राज्य (Pan-India)
          </p>
          <div className="flex flex-wrap gap-2">
            {BRAND.launchStates.slice(0, 6).map((st) => (
              <Link
                key={st.slug}
                href={`/state/${st.slug}`}
                className="px-3 py-1 rounded-md bg-white border border-[#09090B] font-semibold hover:bg-[#F59E0B] transition"
              >
                {st.hindiName}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#B45309]">
            Transparency &amp; Rules
          </p>
          <div className="flex flex-wrap gap-4 font-bold">
            <Link href="/guidelines" className="hover:underline">
              Content Guidelines
            </Link>
            <Link href="/methodology" className="hover:underline">
              Ranking Methodology
            </Link>
            <Link href="/about" className="hover:underline">
              About BawaalRank
            </Link>
          </div>
          <p className="text-xs text-[#52525B] pt-2">{BRAND.copy.disclaimer}</p>
        </div>
      </div>

      <div className="border-t border-[#09090B]/20 bg-[#FDE68A]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono font-bold text-[#09090B]">
          <span>© 2026 {BRAND.name}</span>
          <span>
            Developed by{" "}
            <span className="px-2 py-0.5 rounded bg-[#09090B] text-[#FBBF24]">
              Avi Singh
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
