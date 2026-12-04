"use client";

import { useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { Search, Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { CatalogTerm } from "@/features/terms/data/catalog";

interface CommandSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandSearch({ open, onOpenChange }: CommandSearchProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const { data } = useQuery({
    queryKey: ["live-command-search", query],
    queryFn: async () => {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Search failed");
      return res.json() as Promise<{ success: boolean; data: CatalogTerm[] }>;
    },
    enabled: open,
  });

  if (!open) return null;

  const results = data?.data ?? [];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#09090B]/60 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-xl bg-[#FFFBEB] border-2 border-[#09090B] rounded-xl shadow-[6px_6px_0px_#09090B] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command shouldFilter={false} label="Search BawaalRank">
          <div className="flex items-center gap-2 px-4 py-3 border-b-2 border-[#09090B] bg-[#FEF3C7]">
            <Search className="w-5 h-5 text-[#09090B]" />
            <Command.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="कोई भी शब्द, शहर या राज्य खोजें..."
              className="w-full bg-transparent text-[#09090B] placeholder:text-[#52525B] font-medium text-sm focus:outline-none"
            />
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="p-1 rounded hover:bg-[#F59E0B]/30 text-[#09090B]"
              aria-label="Close search"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2 space-y-1">
            {results.length === 0 ? (
              <div className="py-8 text-center text-sm font-medium text-[#52525B]">
                कोई मिलता-जुलता शब्द नहीं मिला।
              </div>
            ) : (
              <Command.Group
                heading="लाइव रिजल्ट्स"
                className="text-xs font-mono font-bold uppercase tracking-wider text-[#B45309] px-2 py-1"
              >
                {results.map((item) => (
                  <Command.Item
                    key={item.id}
                    value={item.slug}
                    onSelect={() => {
                      onOpenChange(false);
                      router.push(`/term/${item.slug}`);
                    }}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#09090B] cursor-pointer aria-selected:bg-[#F59E0B] aria-selected:text-[#09090B]"
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-[#09090B]" />
                      <span>
                        {item.canonicalText} ({item.transliteration})
                      </span>
                    </div>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/80 border border-[#09090B]/20 text-[#09090B]">
                      {item.cityName} • {item.votes} वोट
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
