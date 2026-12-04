import crypto from "crypto";
import { NextRequest } from "next/server";
import { env } from "@/config/env";
import { ForbiddenError } from "@/lib/api-response";

export const ADMIN_COOKIE_NAME = "bw_admin";

function getAdminSecret(): string | undefined {
  return (
    env.ADMIN_ACCESS_SECRET ??
    (env.NODE_ENV !== "production" ? "bawaal-dev-admin-secret" : undefined)
  );
}

export function createAdminSessionCookie(): string {
  const issuedAt = String(Date.now());
  const sig = crypto
    .createHmac("sha256", env.VISITOR_TOKEN_SECRET)
    .update(`admin:${issuedAt}`)
    .digest("hex");
  return `${issuedAt}.${sig}`;
}

export function verifyAdminSessionCookie(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [issuedAt, sig] = parts;
  if (!issuedAt || !sig) return false;

  const ageMs = Date.now() - Number(issuedAt);
  if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs > 8 * 60 * 60 * 1000) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", env.VISITOR_TOKEN_SECRET)
    .update(`admin:${issuedAt}`)
    .digest("hex");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const expectedSecret = getAdminSecret();
  if (!expectedSecret) return false;

  const expectedUser = process.env.ADMIN_USERNAME ?? "admin";
  const userBuf = Buffer.from(username.trim());
  const expUserBuf = Buffer.from(expectedUser);
  const passBuf = Buffer.from(password);
  const expPassBuf = Buffer.from(expectedSecret);

  const userMatch =
    userBuf.length === expUserBuf.length && crypto.timingSafeEqual(userBuf, expUserBuf);
  const passMatch =
    passBuf.length === expPassBuf.length && crypto.timingSafeEqual(passBuf, expPassBuf);

  return userMatch && passMatch;
}

/**
 * Verifies admin access via either signed HTTP-only `bw_admin` cookie or `x-admin-secret` header.
 */
export function requireAdminAccess(req: NextRequest): void {
  const cookieToken = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (verifyAdminSessionCookie(cookieToken)) {
    return;
  }

  const expected = getAdminSecret();
  if (!expected) {
    throw new ForbiddenError("Admin access is disabled (ADMIN_ACCESS_SECRET not set).");
  }

  const provided = req.headers.get("x-admin-secret") ?? "";
  const providedBuf = Buffer.from(provided);
  const expectedBuf = Buffer.from(expected);

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    throw new ForbiddenError("Admin login required.");
  }
}
