import { NextResponse } from "next/server";
import { writeAuditLog } from "@/lib/audit/logger";
import {
  apiError,
  handleApiError,
  parseJsonBody,
} from "@/lib/api/response";
import { isDatabaseConfigured, prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/security/password";
import { extractClientIp } from "@/lib/security/rateLimit";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  createServerSession,
  getSessionCookieOptions,
} from "@/lib/security/session";
import { LoginSchema } from "@/lib/validation/schemas";

const DUMMY_SCRYPT_HASH =
  "scrypt$v1$0123456789abcdef0123456789abcdef$0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return apiError(
        503,
        "DATABASE_NOT_CONFIGURED",
        "PostgreSQL is not configured. Configure DATABASE_URL or use the read-only demo preview."
      );
    }

    const ipLimited = enforceRateLimit(request, "login-ip", "loginIp");
    if (ipLimited) return ipLimited;

    const body = await parseJsonBody(request);
    const parsed = LoginSchema.parse(body);
    const normalizedEmail = parsed.email.toLowerCase();

    const limited = enforceRateLimit(request, "login", "login", normalizedEmail);
    if (limited) return limited;

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        memberships: {
          include: {
            organization: {
              select: { id: true, name: true, isDemo: true },
            },
          },
          orderBy: { createdAt: "asc" },
        },
      },
    });

    const hashToCheck = user?.passwordHash ?? DUMMY_SCRYPT_HASH;
    const validPassword = await verifyPassword(parsed.password, hashToCheck);

    if (!user || !user.isActive || !validPassword || user.memberships.length === 0) {
      return apiError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );
    }

    const primaryMembership = user.memberships[0];
    const ipAddress = extractClientIp(request.headers);
    const userAgent = request.headers.get("user-agent") ?? undefined;

    const { cookieValue } = await createServerSession({
      userId: user.id,
      activeOrganizationId: primaryMembership.organizationId,
      ipAddress,
      userAgent,
    });

    await Promise.all([
      prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
      writeAuditLog({
        organizationId: primaryMembership.organizationId,
        actorId: user.id,
        actorEmail: user.email,
        actorName: user.name,
        action: "LOGIN",
        entityType: "Session",
        entityId: user.id,
        metadata: { ipAddress },
      }),
    ]);

    const response = NextResponse.json(
      {
        ok: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            activeOrganizationId: primaryMembership.organizationId,
            role: primaryMembership.role,
            organizations: user.memberships.map((m) => ({
              id: m.organization.id,
              name: m.organization.name,
              role: m.role,
              isDemo: m.organization.isDemo,
            })),
          },
        },
      },
      { status: 200 }
    );

    const cookieOpts = getSessionCookieOptions();
    response.cookies.set(cookieOpts.name, cookieValue, cookieOpts);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
