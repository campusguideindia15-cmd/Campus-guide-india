import crypto from "node:crypto";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export interface RateLimitResult {
  allowed: boolean;
  remaining?: number;
  reset?: number;
  mode: "upstash" | "dev_bypass" | "unconfigured_prod";
  reason?: string;
}

function getRedisClient(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

let leadLimiter: Ratelimit | null = null;
let viewLimiter: Ratelimit | null = null;
let aiLimiter: Ratelimit | null = null;
let adminAuthLimiter: Ratelimit | null = null;
let adminWriteLimiter: Ratelimit | null = null;
let adminExportLimiter: Ratelimit | null = null;

function createLimiter(
  prefix: string,
  maxRequests: number,
  window: Parameters<typeof Ratelimit.slidingWindow>[1]
): Ratelimit | null {
  const redis = getRedisClient();
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(maxRequests, window),
    prefix,
  });
}

function getLeadLimiter() {
  return (leadLimiter ??= createLimiter("cgi:rl:leads", 5, "10 m"));
}
function getViewLimiter() {
  return (viewLimiter ??= createLimiter("cgi:rl:views", 20, "1 m"));
}
function getAILimiter() {
  return (aiLimiter ??= createLimiter("cgi:rl:ai", 12, "1 m"));
}
function getAdminAuthLimiter() {
  return (adminAuthLimiter ??= createLimiter("cgi:rl:admin_auth", 10, "15 m"));
}
function getAdminWriteLimiter() {
  return (adminWriteLimiter ??= createLimiter("cgi:rl:admin_write", 60, "1 m"));
}
function getAdminExportLimiter() {
  return (adminExportLimiter ??= createLimiter(
    "cgi:rl:admin_export",
    10,
    "1 m"
  ));
}
/** Extracts client IP safely from proxy headers without logging/storing PII. */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** One-way daily salted hash of an IP for anonymous dedupe keys (never stores raw IP). */
export function hashIpForDedupe(ip: string): string {
  const day = new Date().toISOString().slice(0, 10);
  return crypto
    .createHash("sha256")
    .update(`${day}:${ip}`)
    .digest("hex")
    .slice(0, 20);
}

export async function checkLeadRateLimit(
  identifier: string
): Promise<RateLimitResult> {
  const limiter = getLeadLimiter();
  if (limiter) {
    const res = await limiter.limit(identifier);
    return {
      allowed: res.success,
      remaining: res.remaining,
      reset: res.reset,
      mode: "upstash",
      reason: res.success
        ? undefined
        : "Too many submissions from your network. Please wait a few minutes.",
    };
  }

  if (process.env.NODE_ENV === "production") {
    console.error(
      "[RateLimit] CRITICAL: Upstash Redis is not configured in production for lead submissions. Failing closed."
    );
    return {
      allowed: false,
      mode: "unconfigured_prod",
      reason: "Submission protection is temporarily unavailable.",
    };
  }

  return { allowed: true, mode: "dev_bypass" };
}

export async function checkAdminAuthRateLimit(
  identifier: string
): Promise<RateLimitResult> {
  const limiter = getAdminAuthLimiter();
  if (limiter) {
    const res = await limiter.limit(identifier);
    return {
      allowed: res.success,
      remaining: res.remaining,
      reset: res.reset,
      mode: "upstash",
      reason: res.success
        ? undefined
        : "Too many sign-in attempts. Please try again in 15 minutes.",
    };
  }

  if (process.env.NODE_ENV === "production") {
    console.error(
      "[RateLimit] CRITICAL: Upstash Redis is not configured in production for admin auth. Failing closed."
    );
    return {
      allowed: false,
      mode: "unconfigured_prod",
      reason: "Authentication rate limiting is unavailable.",
    };
  }

  return { allowed: true, mode: "dev_bypass" };
}

export async function checkAdminWriteRateLimit(
  actorUid: string
): Promise<RateLimitResult> {
  const limiter = getAdminWriteLimiter();
  if (limiter) {
    const res = await limiter.limit(actorUid);
    return {
      allowed: res.success,
      remaining: res.remaining,
      reset: res.reset,
      mode: "upstash",
      reason: res.success
        ? undefined
        : "Admin write rate limit exceeded. Please pause briefly.",
    };
  }

  if (process.env.NODE_ENV === "production") {
    console.error(
      "[RateLimit] CRITICAL: Upstash Redis is not configured in production for admin writes. Failing closed."
    );
    return {
      allowed: false,
      mode: "unconfigured_prod",
      reason: "Write rate limiting is unavailable.",
    };
  }

  return { allowed: true, mode: "dev_bypass" };
}

export async function checkAndDedupeCollegeView(
  ip: string,
  collegeId: string
): Promise<{ allowed: boolean; isDuplicate: boolean }> {
  const limiter = getViewLimiter();
  const redis = getRedisClient();

  if (!limiter || !redis) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[RateLimit] Upstash Redis is not configured in production for view analytics. Failing closed."
      );
      return { allowed: false, isDuplicate: false };
    }
    return { allowed: true, isDuplicate: false };
  }

  const ipHash = hashIpForDedupe(ip);
  const rl = await limiter.limit(ipHash);
  if (!rl.success) {
    return { allowed: false, isDuplicate: true };
  }

  const dedupeKey = `cgi:view:dedupe:${ipHash}:${collegeId}`;
  const setResult = await redis.set(dedupeKey, "1", {
    nx: true,
    ex: 60 * 60 * 6,
  });
  const isFirstView = setResult === "OK";

  return { allowed: true, isDuplicate: !isFirstView };
}

export async function checkAIRateLimitAndDailyCap(
  identifier: string
): Promise<{ allowed: boolean; reason?: string }> {
  const limiter = getAILimiter();
  const redis = getRedisClient();

  if (!limiter || !redis) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[RateLimit] CRITICAL: Upstash Redis is not configured in production for AI routes. Failing closed."
      );
      return {
        allowed: false,
        reason: "Our assistant is busy, please book free counselling.",
      };
    }
    return { allowed: true };
  }

  const perUser = await limiter.limit(identifier);
  if (!perUser.success) {
    return {
      allowed: false,
      reason: "Our assistant is busy, please book free counselling.",
    };
  }

  const dailyCap = Number(process.env.AI_DAILY_REQUEST_CAP || "200");
  const todayKey = `cgi:ai:daily:${new Date().toISOString().slice(0, 10)}`;
  const count = await redis.incr(todayKey);
  if (count === 1) {
    await redis.expire(todayKey, 60 * 60 * 25);
  }
  if (count > dailyCap) {
    return {
      allowed: false,
      reason: "Our assistant is busy, please book free counselling.",
    };
  }

  return { allowed: true };
}
export async function checkAdminExportRateLimit(
  actorUid: string
): Promise<RateLimitResult> {
  const limiter = getAdminExportLimiter();

  if (limiter) {
    const res = await limiter.limit(actorUid);

    return {
      allowed: res.success,
      remaining: res.remaining,
      reset: res.reset,
      mode: "upstash",
      reason: res.success
        ? undefined
        : "Too many exports. Please wait a minute before trying again.",
    };
  }

  if (process.env.NODE_ENV === "production") {
    console.error(
      "[RateLimit] CRITICAL: Upstash Redis is not configured in production for admin exports. Failing closed."
    );

    return {
      allowed: false,
      mode: "unconfigured_prod",
      reason: "Export protection is temporarily unavailable.",
    };
  }

  return { allowed: true, mode: "dev_bypass" };
}