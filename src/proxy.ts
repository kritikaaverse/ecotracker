import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  getAllowedOrigins,
  getSecurityHeaders,
} from "@/lib/security/headers";

const SESSION_COOKIE_NAME = "ecotracker_session";
const PUBLIC_PAGE_PATHS = new Set(["/login", "/demo"]);
const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function isProtectedPagePath(pathname: string): boolean {
  if (PUBLIC_PAGE_PATHS.has(pathname)) return false;
  if (pathname.startsWith("/api/")) return false;
  if (pathname.startsWith("/_next/")) return false;
  if (pathname === "/favicon.ico") return false;
  return true;
}

function hasValidCookieShape(value: string | undefined): boolean {
  if (!value) return false;
  const parts = value.split(".");
  return parts.length === 2 && parts[0].length >= 20 && parts[1].length >= 20;
}

function isAllowedReferer(
  refererHeader: string | null,
  allowedOrigins: Set<string>
): boolean {
  if (!refererHeader) return true;
  try {
    const parsed = new URL(refererHeader);
    return allowedOrigins.has(parsed.origin);
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isDev = process.env.NODE_ENV === "development";
  const isHttps =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";
  const secHeaders = getSecurityHeaders(isDev, isHttps);

  // Strict CORS + CSRF Origin/Referer/Fetch-Metadata protection on API routes
  if (pathname.startsWith("/api/")) {
    const requestOrigin = request.headers.get("origin");
    const fetchSite = request.headers.get("sec-fetch-site");
    const referer = request.headers.get("referer");
    const selfOrigin = request.nextUrl.origin;
    const allowedOrigins = getAllowedOrigins(selfOrigin);

    if (request.method === "OPTIONS") {
      if (requestOrigin && !allowedOrigins.has(requestOrigin)) {
        return new NextResponse(null, { status: 403, headers: secHeaders });
      }
      const preflightHeaders = new Headers(secHeaders);
      if (requestOrigin && allowedOrigins.has(requestOrigin)) {
        preflightHeaders.set("Access-Control-Allow-Origin", requestOrigin);
        preflightHeaders.set("Vary", "Origin");
        preflightHeaders.set("Access-Control-Allow-Credentials", "true");
        preflightHeaders.set(
          "Access-Control-Allow-Methods",
          "GET, POST, PATCH, DELETE, OPTIONS"
        );
        preflightHeaders.set("Access-Control-Allow-Headers", "Content-Type");
      }
      return new NextResponse(null, { status: 204, headers: preflightHeaders });
    }

    if (requestOrigin && !allowedOrigins.has(requestOrigin)) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "CORS_FORBIDDEN",
            message:
              "Cross-origin API requests from this origin are not allowed.",
          },
        },
        { status: 403, headers: secHeaders }
      );
    }

    if (MUTATION_METHODS.has(request.method)) {
      const originExplicitlyAllowed =
        Boolean(requestOrigin) && allowedOrigins.has(requestOrigin as string);

      if (
        fetchSite === "cross-site" ||
        (fetchSite === "same-site" && !originExplicitlyAllowed)
      ) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "CSRF_FORBIDDEN",
              message: "Cross-site state-changing requests are rejected.",
            },
          },
          { status: 403, headers: secHeaders }
        );
      }

      if (!requestOrigin && !isAllowedReferer(referer, allowedOrigins)) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "CSRF_FORBIDDEN",
              message: "Cross-origin referer on mutation request rejected.",
            },
          },
          { status: 403, headers: secHeaders }
        );
      }
    }

    const response = NextResponse.next();
    for (const [k, v] of Object.entries(secHeaders)) {
      response.headers.set(k, v);
    }
    if (requestOrigin && allowedOrigins.has(requestOrigin)) {
      response.headers.set("Access-Control-Allow-Origin", requestOrigin);
      response.headers.set("Vary", "Origin");
      response.headers.set("Access-Control-Allow-Credentials", "true");
    }
    return response;
  }

  // Optimistic route protection on private UI routes
  if (isProtectedPagePath(pathname)) {
    const cookieVal = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!hasValidCookieShape(cookieVal)) {
      const loginUrl = new URL("/login", request.url);
      if (pathname !== "/") {
        loginUrl.searchParams.set("next", pathname);
      }
      const redirectRes = NextResponse.redirect(loginUrl);
      for (const [k, v] of Object.entries(secHeaders)) {
        redirectRes.headers.set(k, v);
      }
      return redirectRes;
    }
  }

  const response = NextResponse.next();
  for (const [k, v] of Object.entries(secHeaders)) {
    response.headers.set(k, v);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)" ],
};
