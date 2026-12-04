import { NextRequest } from "next/server";
import { castVoteSchema } from "@/features/terms/schemas/term.schema";
import { castVote } from "@/features/terms/services/term.service";
import { apiError, apiSuccess } from "@/lib/api-response";
import { recordLiveActivity } from "@/lib/live-presence";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getOrCreateVisitorHash, hashValue } from "@/lib/visitor-token";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = castVoteSchema.parse(body);

    const { visitorHash, cookieValueToSet } = await getOrCreateVisitorHash();
    const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
    const ipHash = hashValue(rawIp);
    enforceRateLimit(`vote:${ipHash}`, 30, 60_000);

    const vote = await castVote(parsed, visitorHash, ipHash);
    recordLiveActivity({
      type: "VOTE",
      label: `नया वोट (${parsed.regionSlug})`,
      regionSlug: parsed.regionSlug,
    });
    const res = apiSuccess(vote, "Vote counted!", null, 201);

    if (cookieValueToSet) {
      res.cookies.set("bw_vid", cookieValueToSet, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }

    return res;
  } catch (err) {
    return apiError(err);
  }
}
