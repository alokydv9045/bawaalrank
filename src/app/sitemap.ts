import type { MetadataRoute } from "next";
import { BRAND } from "@/config/brand";
import { INITIAL_TERMS } from "@/features/terms/data/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");

  const staticRoutes = [
    "",
    "/leaderboards",
    "/explore",
    "/compare",
    "/battle",
    "/submit",
    "/guidelines",
    "/methodology",
    "/about",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const languageRoutes = BRAND.languages.map((lang) => ({
    url: `${baseUrl}/languages/${lang.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const termRoutes = INITIAL_TERMS.map((term) => ({
    url: `${baseUrl}/term/${term.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: 0.75,
  }));

  return [...staticRoutes, ...languageRoutes, ...termRoutes];
}
