import crypto from "crypto";
import { cookies } from "next/headers";
import { env } from "@/config/env";

const VISITOR_COOKIE = "bw_vid";

/**
 * Generates or verifies an anonymous, privacy-preserving visitor hash.
 * Zero PII stored; used solely for duplicate vote prevention and rate limiting.
 */
export async function getOrCreateVisitorHash(): Promise<{
  visitorHash: string;
  cookieValueToSet?: string;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(VISITOR_COOKIE)?.value;

  if (existing && verifySignedToken(existing)) {
    const visitorId = existing.split(".")[0];
    return { visitorHash: hashValue(visitorId) };
  }

  const rawId = crypto.randomUUID();
  const signature = signValue(rawId);
  const signedToken = `${rawId}.${signature}`;

  return {
    visitorHash: hashValue(rawId),
    cookieValueToSet: signedToken,
  };
}

function signValue(value: string): string {
  return crypto
    .createHmac("sha256", env.VISITOR_TOKEN_SECRET)
    .update(value)
    .digest("hex");
}

function verifySignedToken(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [value, sig] = parts;
  if (!value || !sig) return false;
  const expected = signValue(value);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function hashValue(value: string): string {
  return crypto
    .createHmac("sha256", env.VISITOR_TOKEN_SECRET)
    .update(value)
    .digest("hex");
}
