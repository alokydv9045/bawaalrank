import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="bawaal-card max-w-lg w-full p-8 text-center space-y-5">
        <span className="inline-block font-mono text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-[#FEF3C7] text-[#09090B] border border-[#09090B]">
          404 — Shabd Gayab Hai
        </span>
        <h1 className="font-display text-4xl font-extrabold text-[#09090B]">
          Yeh Rasta Abhi Nahi Bana
        </h1>
        <p className="text-sm text-[#27272A]">
          The regional page or slang term you&apos;re looking for isn&apos;t on BawaalRank yet.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] text-[#09090B] font-bold border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] hover:bg-[#FBBF24] transition"
          >
            <Compass className="w-4 h-4" />
            Back to BawaalRank
          </Link>
        </div>
      </div>
    </div>
  );
}
