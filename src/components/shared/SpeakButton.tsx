"use client";

import { Volume2 } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { toast } from "sonner";

interface SpeakButtonProps {
  text: string;
  fallbackText?: string;
  size?: "sm" | "md";
  label?: string;
}

/**
 * Reusable speaker button that pronounces Hindi/regional words using
 * the browser's Web Speech API (hi-IN voice preferred).
 */
export function SpeakButton({
  text,
  fallbackText,
  size = "sm",
  label,
}: SpeakButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      toast.info(`उच्चारण: ${fallbackText || text}`);
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const hindiVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("hi")) ??
      voices.find((v) => v.lang.toLowerCase().includes("in"));

    if (hindiVoice) {
      utterance.voice = hindiVoice;
    }
    utterance.lang = "hi-IN";
    utterance.rate = 0.92;
    utterance.pitch = 1.0;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    synth.speak(utterance);
  };

  return (
    <button
      type="button"
      onClick={handleSpeak}
      aria-label={`Listen to ${fallbackText || text}`}
      title={`सुनें: ${text}`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#09090B] transition cursor-pointer shrink-0 ${
        speaking
          ? "bg-[#09090B] text-[#FBBF24] animate-pulse"
          : "bg-[#FEF3C7] text-[#09090B] hover:bg-[#F59E0B]"
      } ${size === "md" ? "px-3.5 py-2 text-xs font-extrabold" : "p-1.5"}`}
    >
      <Volume2 className={size === "md" ? "w-4 h-4" : "w-3.5 h-3.5"} />
      {label && <span>{label}</span>}
    </button>
  );
}
