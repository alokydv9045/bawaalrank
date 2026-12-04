import { NextRequest } from "next/server";
import { getLeaderboards } from "@/features/terms/services/term.service";
import { apiError, apiSuccess } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? "";
    const result = await getLeaderboards({
      track: "rising",
      state: "all",
      language: "all",
      q,
      page: 1,
      limit: 10,
    });
    const res = apiSuccess(result.items, "Search results", result.meta);
    res.headers.set("Cache-Control", "no-store, max-age=0");
    return res;
  } catch (err) {
    return apiError(err);
  }
}
