import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import {
  DM_Sans,
  JetBrains_Mono,
  Montserrat,
  Noto_Sans_Devanagari,
} from "next/font/google";
import { Providers } from "@/components/providers";
import { BRAND } from "@/config/brand";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-devanagari",
  subsets: ["devanagari"],
  weight: ["500", "700", "800"],
});

const appUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    "BawaalRank",
    "Desi Slang",
    "UP Slang",
    "Bihar Slang",
    "Bhojpuri Slang",
    "Hindi Slang",
    "Regional Vocabulary",
    "देसी स्लैंग",
  ],
  metadataBase: new URL(appUrl),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
    url: appUrl,
    type: "website",
    locale: "hi_IN",
    siteName: BRAND.name,
    images: [
      {
        url: "/api/v1/og?word=BawaalRank&native=%E0%A4%AC%E0%A4%B5%E0%A4%BE%E0%A4%B2%E0%A4%B0%E0%A5%88%E0%A4%82%E0%A4%95&region=UP%20%26%20Bihar",
        width: 1200,
        height: 630,
        alt: "BawaalRank — Desi Slang & Regional Trends",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description: BRAND.description,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND.name,
    url: appUrl,
    description: BRAND.description,
    inLanguage: ["hi-IN", "en-IN"],
    potentialAction: {
      "@type": "SearchAction",
      target: `${appUrl}/leaderboards?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang="hi"
      className={`${montserrat.variable} ${dmSans.variable} ${jetbrainsMono.variable} ${notoDevanagari.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-[#09090B] selection:bg-[#F59E0B] selection:text-[#09090B]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>{children}</Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
