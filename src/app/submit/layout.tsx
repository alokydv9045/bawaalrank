import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "नया शब्द या गाली जोड़ें — बिना लॉगिन सबमिशन",
  description:
    "अपने शहर या राज्य का कोई मशहूर देसी शब्द या गाली बिना लॉगिन के 2 स्टेप में BawaalRank पर जोड़ें।",
  alternates: { canonical: "/submit" },
};

export default function SubmitLayout({ children }: { children: ReactNode }) {
  return children;
}
