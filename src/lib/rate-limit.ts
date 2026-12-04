import { RateLimitError } from "./api-response";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/**
 * Simple sliding-window rate limiter per key (e.g., ipHash + route).
 * Protects public mutations and admin secret checks against burst abuse.
 */
export function enforceRateLimit(key: string, maxRequests: number, windowMs: number): void {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || now > current.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (current.count >= maxRequests) {
    throw new RateLimitError("बहुत तेज़ रिक्वेस्ट आ रही हैं। कृपया कुछ सेकंड रुकें।");
  }

  current.count += 1;
}
