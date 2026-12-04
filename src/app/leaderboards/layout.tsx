import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "लीडरबोर्ड — पूरे भारत की टॉप गालियाँ और देसी स्लैंग रैंकिंग",
  description:
    "वोट के हिसाब से भारत के सभी 32 राज्यों, शहरों और बोलियों (हिन्दी, भोजपुरी, मराठी, पंजाबी, हरियाणवी, तमिल, तेलुगु) की लाइव स्लैंग रैंकिंग देखें।",
  alternates: { canonical: "/leaderboards" },
};

export default function LeaderboardsLayout({ children }: { children: ReactNode }) {
  return children;
}
