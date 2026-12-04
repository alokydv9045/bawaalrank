import { describe, expect, it } from "vitest";
import { normalizeTermText } from "@/features/terms/data/catalog";
import { getLeaderboards, submitTerm } from "@/features/terms/services/term.service";
import { ConflictError, ValidationError } from "@/lib/api-response";

describe("BawaalRank Domain Logic", () => {
  it("normalizes Devanagari and Roman text consistently", () => {
    expect(normalizeTermText("  Bhaukaal   ")).toBe("bhaukaal");
    expect(normalizeTermText("भौकाल ")).toBe("भौकाल");
  });

  it("filters leaderboards by state, language, and search query", async () => {
    const biharOnly = await getLeaderboards({
      track: "most-voted",
      state: "bihar",
      language: "all",
      q: "",
      page: 1,
      limit: 20,
    });
    expect(biharOnly.items.length).toBeGreaterThan(0);
    expect(biharOnly.items.every((item) => item.stateSlug === "bihar")).toBe(true);

    const bhojpuriSearch = await getLeaderboards({
      track: "rising",
      state: "all",
      language: "bhojpuri",
      q: "baklol",
      page: 1,
      limit: 20,
    });
    expect(bhojpuriSearch.items).toHaveLength(1);
    expect(bhojpuriSearch.items[0]?.transliteration).toBe("Baklol");
  }, 15000);

  it("blocks PII (phone numbers and emails) in submissions", async () => {
    await expect(
      submitTerm(
        {
          rawText: "TestWord",
          transliteration: "TestWord",
          meaning: "Call me at 9876543210 for details",
          languageSlug: "hindi",
          categorySlug: "humorous-slang",
          stateSlug: "uttar-pradesh",
          citySlug: "lucknow",
        },
        "visitor_hash",
        "ip_hash"
      )
    ).rejects.toThrow(ValidationError);
  });

  it("rejects duplicate terms already trending in the catalog", async () => {
    await expect(
      submitTerm(
        {
          rawText: "भौकाल",
          transliteration: "Bhaukaal",
          meaning: "Duplicate test meaning",
          languageSlug: "hindi",
          categorySlug: "swagger-vibe",
          stateSlug: "uttar-pradesh",
          citySlug: "lucknow",
        },
        "visitor_hash",
        "ip_hash"
      )
    ).rejects.toThrow(ConflictError);
  });
});
