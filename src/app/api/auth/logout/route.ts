import { NextResponse } from "next/server";
import { writeAuditLog } from "@/lib/audit/logger";
import { handleApiError } from "@/lib/api/response";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  getSessionCookieOptions,
  getVerifiedSession,
  revokeCurrentSession,
} from "@/lib/security/session";

export async function POST(request?: Request) {
  try {
    if (request) {
      const limited = enforceRateLimit(request, "logout", "write");
      if (limited) return limited;
    }

    const current = await getVerifiedSession();
    await revokeCurrentSession();

    if (current) {
      await writeAuditLog({
        organizationId: current.activeOrganizationId,
        actorId: current.user.id,
        actorEmail: current.user.email,
        actorName: current.user.name,
        action: "LOGOUT",
        entityType: "Session",
        entityId: current.sessionId,
      });
    }

    const response = NextResponse.json({ ok: true, data: { loggedOut: true } });
    const expiredOpts = getSessionCookieOptions(0);
    response.cookies.set(expiredOpts.name, "", expiredOpts);
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
