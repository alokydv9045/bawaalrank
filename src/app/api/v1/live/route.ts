import { NextRequest } from "next/server";
import { apiError, apiSuccess } from "@/lib/api-response";
import { getLiveSnapshot, recordVisitorHeartbeat } from "@/lib/live-presence";
import { getOrCreateVisitorHash } from "@/lib/visitor-token";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const region = searchParams.get("region") ?? "all";
    const page = searchParams.get("page") ?? "/";

    const { visitorHash, cookieValueToSet } = await getOrCreateVisitorHash();
    recordVisitorHeartbeat(visitorHash, region, page);

    const snapshot = getLiveSnapshot(region);
    const res = apiSuccess(snapshot, "Live presence snapshot");
    res.headers.set("Cache-Control", "no-store, max-age=0");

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
