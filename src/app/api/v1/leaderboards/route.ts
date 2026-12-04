import { NextRequest } from "next/server";
import { leaderboardQuerySchema } from "@/features/terms/schemas/term.schema";
import { getLeaderboards } from "@/features/terms/services/term.service";
import { apiError, apiSuccess } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const parsed = leaderboardQuerySchema.parse({
      track: searchParams.get("track") ?? undefined,
      state: searchParams.get("state") ?? undefined,
      city: searchParams.get("city") ?? undefined,
      language: searchParams.get("language") ?? undefined,
      q: searchParams.get("q") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    });

    const result = await getLeaderboards(parsed);
    const res = apiSuccess(result.items, "Leaderboards fetched", result.meta);
    res.headers.set("Cache-Control", "no-store, max-age=0");
    return res;
  } catch (err) {
    return apiError(err);
  }
}
