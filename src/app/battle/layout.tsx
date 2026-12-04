import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "बवाल बैटल — दो देसी शब्दों में लाइव वोटिंग अखाड़ा",
  description:
    "BawaalRank के लाइव शब्द बनाम शब्द अखाड़े में वोट करें और चुनें कि किस क्षेत्रीय स्लैंग का असर ज़्यादा दमदार है।",
  alternates: { canonical: "/battle" },
};

export default function BattleLayout({ children }: { children: ReactNode }) {
  return children;
}
