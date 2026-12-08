import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/security/password";
import { checkRateLimit, resetRateLimitsForTests } from "@/lib/security/rateLimit";
import { sanitizeCsvCell, buildSafeCsv } from "@/lib/security/csv";
import {
  serializeSignedSessionCookie,
  verifySignedSessionCookie,
} from "@/lib/security/session";
import { proxy } from "@/proxy";

describe("Security Controls: Password Hashing, Session Signing, CSV & Rate Limiting", () => {
  beforeEach(() => {
    resetRateLimitsForTests();
  });

  it("hashes passwords asynchronously with unique per-password salts and handles malformed hashes safely", async () => {
    const h1 = await hashPassword("StrongPass!2026");
    const h2 = await hashPassword("StrongPass!2026");
    expect(h1).not.toBe(h2);
    expect(h1).not.toContain("StrongPass!2026");
    expect(h1.startsWith("scrypt$v1$")).toBe(true);

    expect(await verifyPassword("StrongPass!2026", h1)).toBe(true);
    expect(await verifyPassword("WrongPass!2026", h1)).toBe(false);
    expect(await verifyPassword("StrongPass!2026", "malformed-hash")).toBe(false);
    expect(await verifyPassword("StrongPass!2026", "scrypt$v1$bad$hex")).toBe(false);
    expect(await verifyPassword("", h1)).toBe(false);
  });

  it("signs and verifies session cookies and rejects tampered tokens", () => {
    const signed = serializeSignedSessionCookie("raw-token-1234567890abcdef");
    expect(verifySignedSessionCookie(signed)).toBe("raw-token-1234567890abcdef");
    expect(verifySignedSessionCookie(`${signed}tampered`)).toBeNull();
    expect(verifySignedSessionCookie("invalid")).toBeNull();
  });

  it("neutralizes spreadsheet formula injection in CSV exports", () => {
    expect(sanitizeCsvCell("=CMD|'/C calc'!A0")).toBe("'=CMD|'/C calc'!A0");
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvCell("@HYPERLINK(\"http://evil\")")).toBe(
      "\"'@HYPERLINK(\"\"http://evil\"\")\""
    );
    expect(sanitizeCsvCell("\t=1+1")).toBe("'\t=1+1");

    const csv = buildSafeCsv(["Name", "Formula"], [["Safe", "=1+1"]]);
    expect(csv).toBe("Name,Formula\nSafe,'=1+1");
  });

  it("enforces sliding-window rate limiting and computes retryAfterSeconds", () => {
    const cfg = { windowMs: 60_000, maxRequests: 3 };
    expect(checkRateLimit("login:test:1.2.3.4", cfg, 1000).allowed).toBe(true);
    expect(checkRateLimit("login:test:1.2.3.4", cfg, 2000).allowed).toBe(true);
    expect(checkRateLimit("login:test:1.2.3.4", cfg, 3000).allowed).toBe(true);

    const blocked = checkRateLimit("login:test:1.2.3.4", cfg, 4000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});

describe("Proxy Security Headers, Route Protection & CORS", () => {
  it("redirects unauthenticated requests on private UI routes to /login", () => {
    const req = new NextRequest("http://localhost:3000/activities");
    const res = proxy(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login?next=%2Factivities");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("x-frame-options")).toBe("DENY");
    expect(res.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
  });

  it("allows /demo and /login without a session cookie", () => {
    const demoReq = new NextRequest("http://localhost:3000/demo");
    const demoRes = proxy(demoReq);
    expect(demoRes.status).toBe(200);
    expect(demoRes.headers.get("referrer-policy")).toBe(
      "strict-origin-when-cross-origin"
    );
  });

  it("rejects untrusted cross-origin API requests without wildcard CORS", () => {
    const evilReq = new NextRequest("http://localhost:3000/api/activities", {
      headers: { origin: "https://evil-attacker.example" },
    });
    const res = proxy(evilReq);
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("allows same-origin API requests with explicit origin echo and rejects CSRF cross-site mutations", () => {
    const okReq = new NextRequest("http://localhost:3000/api/activities", {
      headers: { origin: "http://localhost:3000" },
    });
    const res = proxy(okReq);
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "http://localhost:3000"
    );

    const crossSitePost = new NextRequest("http://localhost:3000/api/activities", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site" },
    });
    expect(proxy(crossSitePost).status).toBe(403);

    const badRefererPost = new NextRequest("http://localhost:3000/api/activities", {
      method: "POST",
      headers: { referer: "https://attacker.example/phish.html" },
    });
    expect(proxy(badRefererPost).status).toBe(403);
  });
});

// Keep vi referenced cleanly
vi.fn();
