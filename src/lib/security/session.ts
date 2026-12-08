import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import type { AuthenticatedSessionUser, MembershipRole } from "@/types/ecotracker";

export const SESSION_COOKIE_NAME = "ecotracker_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const globalForSecret = globalThis as unknown as {
  __ecoTrackerDevSecret?: string;
};

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET must be configured with at least 32 characters in production."
    );
  }
  if (!globalForSecret.__ecoTrackerDevSecret) {
    globalForSecret.__ecoTrackerDevSecret = randomBytes(32).toString("hex");
  }
  return globalForSecret.__ecoTrackerDevSecret;
}

export function hashSessionToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

function signToken(rawToken: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("base64url");
}

export function serializeSignedSessionCookie(rawToken: string): string {
  const signature = signToken(rawToken);
  return `${rawToken}.${signature}`;
}

export function verifySignedSessionCookie(cookieValue: string): string | null {
  if (!cookieValue || typeof cookieValue !== "string") return null;
  const dotIdx = cookieValue.indexOf(".");
  if (dotIdx <= 0 || dotIdx === cookieValue.length - 1) return null;

  const rawToken = cookieValue.slice(0, dotIdx);
  const providedSig = cookieValue.slice(dotIdx + 1);
  if (!rawToken || !providedSig) return null;

  try {
    const expectedSig = signToken(rawToken);
    const a = Buffer.from(providedSig, "utf8");
    const b = Buffer.from(expectedSig, "utf8");
    if (a.length !== b.length) return null;
    return timingSafeEqual(a, b) ? rawToken : null;
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export interface VerifiedSessionContext {
  sessionId: string;
  user: AuthenticatedSessionUser;
  activeOrganizationId: string;
  role: MembershipRole;
}

export async function createServerSession(params: {
  userId: string;
  activeOrganizationId: string;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{ cookieValue: string; expiresAt: Date }> {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId: params.userId,
      activeOrganizationId: params.activeOrganizationId,
      expiresAt,
      ipAddress: params.ipAddress?.slice(0, 128) ?? null,
      userAgent: params.userAgent?.slice(0, 256) ?? null,
    },
  });

  return {
    cookieValue: serializeSignedSessionCookie(rawToken),
    expiresAt,
  };
}

export async function revokeCurrentSession(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieVal) return;

  const rawToken = verifySignedSessionCookie(cookieVal);
  if (!rawToken) return;

  const tokenHash = hashSessionToken(rawToken);
  await prisma.session.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function getVerifiedSession(): Promise<VerifiedSessionContext | null> {
  if (!isDatabaseConfigured()) return null;

  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!cookieVal) return null;

  const rawToken = verifySignedSessionCookie(cookieVal);
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          isActive: true,
          memberships: {
            include: {
              organization: {
                select: {
                  id: true,
                  name: true,
                  isDemo: true,
                },
              },
            },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.revokedAt !== null) return null;
  if (session.expiresAt.getTime() <= Date.now()) return null;
  if (!session.user.isActive) return null;
  if (session.user.memberships.length === 0) return null;

  const memberships = session.user.memberships;
  const activeMembership =
    memberships.find((m) => m.organizationId === session.activeOrganizationId) ??
    memberships[0];

  if (!activeMembership) return null;

  const user: AuthenticatedSessionUser = {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
    activeOrganizationId: activeMembership.organizationId,
    role: activeMembership.role,
    organizations: memberships.map((m) => ({
      id: m.organization.id,
      name: m.organization.name,
      role: m.role,
      isDemo: m.organization.isDemo,
    })),
  };

  return {
    sessionId: session.id,
    user,
    activeOrganizationId: activeMembership.organizationId,
    role: activeMembership.role,
  };
}
