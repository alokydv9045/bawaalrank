import type { MetadataRoute } from "next";
import { BRAND } from "@/config/brand";
import { INDIA_STATES } from "@/config/india-states";
import { INITIAL_TERMS } from "@/features/terms/data/catalog";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");

  const staticRoutes: MetadataRoute.Sitemap = [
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
    changeFrequency: "daily",
    priority: route === "" ? 1.0 : 0.85,
  }));

  const stateRoutes: MetadataRoute.Sitemap = INDIA_STATES.map((st) => ({
    url: `${baseUrl}/state/${st.slug}`,
    lastModified: new Date(),
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const languageRoutes: MetadataRoute.Sitemap = BRAND.languages.map((lang) => ({
    url: `${baseUrl}/languages/${lang.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  let termRoutes: MetadataRoute.Sitemap = [];
  if (process.env.DATABASE_URL) {
    try {
      const dbTerms = await prisma.term.findMany({
        where: { status: "APPROVED" },
        select: { slug: true, updatedAt: true },
        take: 1000,
      });
      if (dbTerms.length > 0) {
        termRoutes = dbTerms.map((t) => ({
          url: `${baseUrl}/term/${t.slug}`,
          lastModified: t.updatedAt,
          changeFrequency: "daily",
          priority: 0.75,
        }));
      }
    } catch {
      // Fallback to static catalog
    }
  }

  if (termRoutes.length === 0) {
    termRoutes = INITIAL_TERMS.map((term) => ({
      url: `${baseUrl}/term/${term.slug}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.75,
    }));
  }

  return [...staticRoutes, ...stateRoutes, ...languageRoutes, ...termRoutes];
}
