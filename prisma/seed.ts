import { PrismaClient } from "@prisma/client";
import { BRAND } from "../src/config/brand";
import { CATEGORIES, INITIAL_TERMS } from "../src/features/terms/data/catalog";

const prisma = new PrismaClient();

async function resetDatabase() {
  console.log("Resetting all existing MongoDB collections...");
  await prisma.auditLog.deleteMany();
  await prisma.report.deleteMany();
  await prisma.trendSnapshot.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.termRegion.deleteMany();
  await prisma.termAlias.deleteMany();
  await prisma.term.deleteMany();
  await prisma.category.deleteMany();
  await prisma.language.deleteMany();
  await prisma.area.deleteMany();
  await prisma.city.deleteMany();
  await prisma.district.deleteMany();
  await prisma.state.deleteMany();
  console.log("Old DB data cleared.");
}

async function main() {
  await resetDatabase();

  console.log("Seeding all Indian states, cities, languages, and categories...");
  for (const state of BRAND.launchStates) {
    const dbState = await prisma.state.create({
      data: {
        name: state.name,
        hindiName: state.hindiName,
        slug: state.slug,
        code: state.code,
        zone: state.zone,
        isLaunch: true,
      },
    });

    for (const cityName of state.topCities) {
      const citySlug = `${cityName.toLowerCase().replace(/\s+/g, "-")}-${state.code.toLowerCase()}`;
      const district = await prisma.district.create({
        data: {
          stateId: dbState.id,
          name: cityName,
          slug: citySlug,
        },
      });

      await prisma.city.create({
        data: {
          districtId: district.id,
          name: cityName,
          slug: citySlug,
        },
      });
    }
  }

  const languageMap = new Map<string, string>();
  for (const lang of BRAND.languages) {
    const created = await prisma.language.create({
      data: { name: lang.name, native: lang.native, slug: lang.slug },
    });
    languageMap.set(lang.slug, created.id);
  }

  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const created = await prisma.category.create({
      data: { name: cat.name, slug: cat.slug },
    });
    categoryMap.set(cat.slug, created.id);
  }

  const fallbackLangId = languageMap.get("hindi")!;
  const fallbackCatId = categoryMap.get("regional-idiom")!;

  console.log(`Seeding ${INITIAL_TERMS.length} regional terms...`);
  const seenTextLang = new Set<string>();
  let seededCount = 0;

  for (const item of INITIAL_TERMS) {
    const languageId = languageMap.get(item.languageSlug) ?? fallbackLangId;
    const categoryId = categoryMap.get(item.categorySlug) ?? fallbackCatId;
    const dedupeKey = `${item.canonicalText}::${languageId}`;
    if (seenTextLang.has(dedupeKey)) {
      continue;
    }
    seenTextLang.add(dedupeKey);

    const term = await prisma.term.create({
      data: {
        canonicalText: item.canonicalText,
        transliteration: item.transliteration,
        slug: item.slug,
        meaning: item.meaning,
        usageExample: item.usageExample,
        languageId,
        categoryId,
        status: "APPROVED",
        voteCount: item.votes,
        submissionCount: item.submissions,
        risingScore: item.risingScore,
        rankDelta: item.rankDelta,
      },
    });

    await prisma.termRegion.create({
      data: {
        termId: term.id,
        regionType: "CITY",
        regionSlug: item.citySlug,
        stateSlug: item.stateSlug,
        cityName: item.cityName,
      },
    });

    seededCount += 1;
  }

  console.log(`BawaalRank MongoDB seed complete! Seeded ${seededCount} terms.`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
