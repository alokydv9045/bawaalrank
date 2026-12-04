import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "पूरा भारत एक्सप्लोरर — राज्य और शहर के हिसाब से देसी स्लैंग",
  description:
    "उत्तर भारत, दक्षिण भारत, पूर्व, पश्चिम, मध्य और पूर्वोत्तर भारत के हर राज्य व शहर के मशहूर देसी शब्द और स्लैंग खोजें।",
  alternates: { canonical: "/explore" },
};

export default function ExploreLayout({ children }: { children: ReactNode }) {
  return children;
}
