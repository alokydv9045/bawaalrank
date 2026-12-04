import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "शहर बनाम शहर तुलना — किस शहर के शब्द सबसे ज़्यादा ट्रेंडिंग हैं?",
  description:
    "दिल्ली बनाम मुंबई, लखनऊ बनाम पटना, जयपुर बनाम इंदौर — भारत के किसी भी दो शहरों की देसी स्लैंग और वोटिंग तुलना देखें।",
  alternates: { canonical: "/compare" },
};

export default function CompareLayout({ children }: { children: ReactNode }) {
  return children;
}
