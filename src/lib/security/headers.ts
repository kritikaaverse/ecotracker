export function buildContentSecurityPolicy(
  isDev: boolean,
  upgradeInsecureRequests = !isDev
): string {
  const directives = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (!isDev && upgradeInsecureRequests) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

export function getSecurityHeaders(
  isDev: boolean,
  isHttps = !isDev
): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Security-Policy": buildContentSecurityPolicy(isDev, isHttps),
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy":
      "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "X-DNS-Prefetch-Control": "off",
  };

  if (!isDev && isHttps) {
    headers["Strict-Transport-Security"] =
      "max-age=63072000; includeSubDomains; preload";
  }

  return headers;
}

export function getAllowedOrigins(requestOrigin?: string): Set<string> {
  const allowed = new Set<string>();
  if (requestOrigin) {
    allowed.add(requestOrigin);
  }
  const envOrigins = process.env.ALLOWED_ORIGINS ?? "";
  for (const entry of envOrigins.split(",")) {
    const trimmed = entry.trim();
    if (trimmed) {
      allowed.add(trimmed);
    }
  }
  return allowed;
}
