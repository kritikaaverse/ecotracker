import path from "node:path";
import type { NextConfig } from "next";
import { getSecurityHeaders } from "./src/lib/security/headers";

const isDev = process.env.NODE_ENV === "development";
const isHttpsDeployment =
  !isDev &&
  (process.env.VERCEL === "1" ||
    process.env.FORCE_HTTPS === "true" ||
    process.env.NODE_ENV === "production");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    // Emit HSTS in production, but avoid upgrade-insecure-requests on local HTTP `next start` unless HTTPS is enforced
    const enforceHttpsUpgrade =
      process.env.VERCEL === "1" || process.env.FORCE_HTTPS === "true";
    const secHeaders = Object.entries(
      getSecurityHeaders(isDev, enforceHttpsUpgrade && isHttpsDeployment)
    ).map(([key, value]) => ({ key, value }));
    return [
      {
        source: "/(.*)",
        headers: secHeaders,
      },
    ];
  },
};

export default nextConfig;
