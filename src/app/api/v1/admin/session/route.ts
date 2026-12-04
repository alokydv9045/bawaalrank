import { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionCookie } from "@/lib/admin-guard";
import { apiSuccess } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return apiSuccess({ authenticated: verifyAdminSessionCookie(token) });
}

export async function DELETE() {
  const res = apiSuccess({ authenticated: false }, "Logged out");
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
