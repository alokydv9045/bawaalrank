"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Flame, Home, Menu, Plus, Search, Swords, Trophy, X } from "lucide-react";
import { useState } from "react";
import { BRAND } from "@/config/brand";

interface NavbarProps {
  onOpenSearch: () => void;
}

const MOBILE_DOCK_ITEMS = [
  { href: "/", label: "होम", icon: Home },
  { href: "/leaderboards", label: "रैंकिंग", icon: Trophy },
  { href: "/explore", label: "भारत", icon: Compass },
  { href: "/battle", label: "बैटल", icon: Swords },
  { href: "/submit", label: "जोड़ें", icon: Plus },
] as const;

export function Navbar({ onOpenSearch }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#FFFBEB]/95 backdrop-blur-md border-b-2 border-[#09090B]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* BawaalRank Brand Mark */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0 min-w-0">
            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#F59E0B] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] flex items-center justify-center group-hover:-translate-y-0.5 transition shrink-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-[#09090B] fill-[#09090B]" />
            </span>
            <div className="leading-none min-w-0">
              <span className="font-display text-base sm:text-xl font-extrabold tracking-tight text-[#09090B] block truncate">
                {BRAND.name}
              </span>
              <span className="font-mono text-[9px] sm:text-[10px] font-bold tracking-wider text-[#B45309] block truncate">
                {BRAND.shortTagline}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-bold text-[#09090B]">
            <Link href="/leaderboards" className="hover:text-[#B45309] transition flex items-center gap-1.5 whitespace-nowrap">
              <Trophy className="w-4 h-4" />
              Leaderboards
            </Link>
            <Link href="/explore" className="hover:text-[#B45309] transition whitespace-nowrap">
              पूरा भारत
            </Link>
            <Link href="/compare" className="hover:text-[#B45309] transition whitespace-nowrap">
              Compare Cities
            </Link>
            <Link href="/battle" className="hover:text-[#B45309] transition flex items-center gap-1.5 whitespace-nowrap">
              <Swords className="w-4 h-4" />
              Bawaal Battle
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search BawaalRank"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white text-[#09090B] text-xs sm:text-sm font-semibold border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] hover:bg-[#FEF3C7] transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline-block font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#FEF3C7] border border-[#09090B]/30">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/submit"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#F59E0B] text-[#09090B] text-xs sm:text-sm font-extrabold border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] hover:bg-[#FBBF24] active:translate-y-0.5 transition whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Submit Word</span>
              <span className="sm:hidden">जोड़ें</span>
            </Link>

            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-1.5 sm:p-2 rounded-lg border-2 border-[#09090B] bg-white text-[#09090B] cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t-2 border-[#09090B] bg-[#FEF3C7] px-4 py-3 space-y-1 text-sm font-bold text-[#09090B]">
            <Link href="/leaderboards" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
              Leaderboards
            </Link>
            <Link href="/explore" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
              पूरा भारत एक्सप्लोरर
            </Link>
            <Link href="/compare" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
              Compare Cities
            </Link>
            <Link href="/battle" className="block py-2 border-b border-[#09090B]/15" onClick={() => setMobileOpen(false)}>
              Bawaal Battle
            </Link>
            <Link href="/guidelines" className="block py-2" onClick={() => setMobileOpen(false)}>
              नियम व नीति (Just for Fun)
            </Link>
          </div>
        )}
      </header>

      {/* Mobile Bottom Thumb-Friendly Dock */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFBEB]/95 backdrop-blur-md border-t-2 border-[#09090B] px-2 py-1.5 flex items-center justify-around"
      >
        {MOBILE_DOCK_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition ${
                active
                  ? "bg-[#F59E0B] text-[#09090B] border border-[#09090B]"
                  : "text-[#09090B]/80 hover:text-[#09090B]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
