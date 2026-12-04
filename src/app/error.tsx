"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="bawaal-card max-w-md w-full p-8 text-center space-y-4">
        <div className="mx-auto w-12 h-12 rounded-xl bg-[#F59E0B] border-2 border-[#09090B] flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-[#09090B]" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[#09090B]">
          Thoda Bawaal Ho Gaya!
        </h2>
        <p className="text-sm text-[#27272A]">
          {error.message || "Something unexpected happened while loading this page."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] text-[#09090B] font-bold border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] hover:bg-[#FBBF24] active:translate-y-0.5 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Try Again
        </button>
      </div>
    </div>
  );
}
