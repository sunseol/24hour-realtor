import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

let limiter: Ratelimit | undefined;

export async function mediaQuota(): Promise<{ status: 200 | 429 | 503; retryAfter?: string }> {
  if (process.env.NODE_ENV !== "production") return { status: 200 };
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return { status: 503 };
  }

  try {
    limiter ??= new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.fixedWindow(250, "1 h"),
      prefix: "brokerage:github-media:v1",
      analytics: false,
    });
    const result = await limiter.limit("all-requests");
    if (result.reason === "timeout") return { status: 503 };
    if (!result.success) {
      return { status: 429, retryAfter: String(Math.max(1, Math.ceil((result.reset - Date.now()) / 1000))) };
    }
    return { status: 200 };
  } catch {
    return { status: 503 };
  }
}
