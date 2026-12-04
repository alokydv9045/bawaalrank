import { NextRequest } from "next/server";
import { createSubmissionSchema } from "@/features/terms/schemas/term.schema";
import { submitTerm } from "@/features/terms/services/term.service";
import { apiError, apiSuccess } from "@/lib/api-response";
import { recordLiveActivity } from "@/lib/live-presence";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getOrCreateVisitorHash, hashValue } from "@/lib/visitor-token";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createSubmissionSchema.parse(body);

    const { visitorHash, cookieValueToSet } = await getOrCreateVisitorHash();
    const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
    const ipHash = hashValue(rawIp);
    enforceRateLimit(`sub:${ipHash}`, 8, 60_000);

    const result = await submitTerm(parsed, visitorHash, ipHash);
    recordLiveActivity({
      type: "SUBMISSION",
      label: `अप्रूवल के लिए नया शब्द: ${parsed.rawText}`,
      regionSlug: parsed.citySlug,
    });
    const res = apiSuccess(
      result,
      "शब्द सबमिट हो गया! एडमिन अप्रूवल के बाद यह लाइव रैंकिंग पर दिखेगा।",
      null,
      201
    );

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
