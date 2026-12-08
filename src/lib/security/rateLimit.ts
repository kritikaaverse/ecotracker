interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  limit: number;
  retryAfterSeconds: number;
}

const globalStore = globalThis as unknown as {
  __ecoTrackerRateLimits?: Map<string, RateLimitEntry>;
};

function getStore(): Map<string, RateLimitEntry> {
  if (!globalStore.__ecoTrackerRateLimits) {
    globalStore.__ecoTrackerRateLimits = new Map<string, RateLimitEntry>();
  }
  return globalStore.__ecoTrackerRateLimits;
}

export const RATE_LIMIT_PRESETS = {
  login: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
  loginIp: { windowMs: 15 * 60 * 1000, maxRequests: 30 },
  write: { windowMs: 60 * 1000, maxRequests: 60 },
  export: { windowMs: 60 * 1000, maxRequests: 20 },
  read: { windowMs: 60 * 1000, maxRequests: 180 },
} as const satisfies Record<string, RateLimitConfig>;

/**
 * Sliding-window in-memory rate limiter keyed by bucket + client identifier.
 * Keeps memory bounded by pruning expired timestamps on every check.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig,
  nowMs: number = Date.now()
): RateLimitResult {
  const store = getStore();
  const cutoff = nowMs - config.windowMs;
  const entry = store.get(key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= config.maxRequests) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterMs = Math.max(1000, oldest + config.windowMs - nowMs);
    store.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      limit: config.maxRequests,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(nowMs);
  store.set(key, { timestamps: recent });

  // Occasional cleanup to avoid unbounded map growth
  if (store.size > 5000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.length === 0 || v.timestamps[v.timestamps.length - 1] <= cutoff) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, config.maxRequests - recent.length),
    limit: config.maxRequests,
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitsForTests(): void {
  getStore().clear();
}

const SAFE_IP_REGEX = /^[0-9a-fA-F:.]{3,64}$/;

export function extractClientIp(headers: Headers): string {
  const trustedHeaders = [
    "x-vercel-forwarded-for",
    "cf-connecting-ip",
    "x-real-ip",
    "x-forwarded-for",
  ];
  for (const headerName of trustedHeaders) {
    const val = headers.get(headerName);
    if (!val) continue;
    const candidate = val.split(",")[0]?.trim();
    if (candidate && SAFE_IP_REGEX.test(candidate)) {
      return candidate;
    }
  }
  return "127.0.0.1";
}
