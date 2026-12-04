import { NextRequest } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionCookie,
  verifyAdminCredentials,
} from "@/lib/admin-guard";
import { apiError, apiSuccess, ForbiddenError } from "@/lib/api-response";
import { enforceRateLimit } from "@/lib/rate-limit";
import { hashValue } from "@/lib/visitor-token";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username required"),
  password: z.string().min(1, "Password required"),
});

export async function POST(req: NextRequest) {
  try {
    const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "127.0.0.1";
    enforceRateLimit(`admin-login:${hashValue(rawIp)}`, 10, 60_000);

    const body = await req.json();
    const { username, password } = loginSchema.parse(body);

    if (!verifyAdminCredentials(username, password)) {
      throw new ForbiddenError("गलत Username या Password!");
    }

    const token = createAdminSessionCookie();
    const res = apiSuccess({ authenticated: true, username }, "Admin login successful");

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" || req.nextUrl.protocol === "https:";
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 8 * 60 * 60,
    });

    return res;
  } catch (err) {
    return apiError(err);
  }
}
