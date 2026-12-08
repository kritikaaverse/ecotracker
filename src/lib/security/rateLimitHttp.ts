import { apiError } from "@/lib/api/response";
import {
  RATE_LIMIT_PRESETS,
  checkRateLimit,
  extractClientIp,
  type RateLimitConfig,
} from "@/lib/security/rateLimit";

export function enforceRateLimit(
  request: Request,
  bucket: string,
  preset: keyof typeof RATE_LIMIT_PRESETS | RateLimitConfig,
  subjectKey?: string
) {
  const config =
    typeof preset === "string" ? RATE_LIMIT_PRESETS[preset] : preset;
  const ip = extractClientIp(request.headers);
  const key = subjectKey ? `${bucket}:${subjectKey}:${ip}` : `${bucket}:${ip}`;
  const result = checkRateLimit(key, config);

  if (!result.allowed) {
    return apiError(
      429,
      "RATE_LIMITED",
      `Too many requests. Please retry after ${result.retryAfterSeconds} seconds.`,
      undefined,
      {
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": "0",
      }
    );
  }
  return null;
}
