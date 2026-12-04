"use client";

import Link from "next/link";
import { Flame, Menu, Plus, Search, Swords, Trophy, X } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/config/brand";

interface NavbarProps {
  onOpenSearch: () => void;
}

export function Navbar({ onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FFFBEB]/95 backdrop-blur-md border-b-2 border-[#09090B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* BawaalRank Brand Mark */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <span className="w-9 h-9 rounded-lg bg-[#F59E0B] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] flex items-center justify-center group-hover:-translate-y-0.5 transition">
            <Flame className="w-5 h-5 text-[#09090B] fill-[#09090B]" />
          </span>
          <div className="leading-none">
            <span className="font-display text-xl font-extrabold tracking-tight text-[#09090B] block">
              {BRAND.name}
            </span>
            <span className="font-mono text-[10px] font-bold tracking-wider text-[#B45309] block">
              {BRAND.shortTagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold text-[#09090B]">
          <Link href="/leaderboards" className="hover:text-[#B45309] transition flex items-center gap-1.5">
            <Trophy className="w-4 h-4" />
            Leaderboards
          </Link>
          <Link href="/explore" className="hover:text-[#B45309] transition">
            पूरा भारत
          </Link>
          <Link href="/compare" className="hover:text-[#B45309] transition">
            Compare Cities
          </Link>
          <Link href="/battle" className="hover:text-[#B45309] transition flex items-center gap-1.5">
            <Swords className="w-4 h-4" />
            Bawaal Battle
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white text-[#09090B] text-sm font-semibold border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] hover:bg-[#FEF3C7] transition cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline-block font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B]/30">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F59E0B] text-[#09090B] text-sm font-extrabold border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] hover:bg-[#FBBF24] active:translate-y-0.5 transition"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Submit Word</span>
            <span className="sm:hidden">Add</span>
          </Link>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg border-2 border-[#09090B] bg-white text-[#09090B]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-[#09090B] bg-[#FEF3C7] px-4 py-4 space-y-2 text-sm font-bold text-[#09090B]">
          <Link href="/leaderboards" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
            Leaderboards
          </Link>
          <Link href="/explore" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
            Explore UP &amp; Bihar
          </Link>
          <Link href="/compare" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
            Compare Cities
          </Link>
          <Link href="/battle" className="block py-2" onClick={() => setMobileOpen(false)}>
            Bawaal Battle
          </Link>
        </div>
      )}
    </header>
  );
}
