"use client";

import { useState, type ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CommandSearch } from "@/components/shared/CommandSearch";

export function PageShell({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenSearch={() => setSearchOpen(true)} />
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10">
        {children}
      </main>
      <Footer />
    </div>
  );
}
