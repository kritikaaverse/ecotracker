import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { MarkNotificationsReadSchema } from "@/lib/validation/schemas";

export async function POST(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("activity:read");
    const limited = enforceRateLimit(
      request,
      "notifications-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const { id, all } = MarkNotificationsReadSchema.parse(body);

    if (all) {
      await prisma.notification.updateMany({
        where: { organizationId: ctx.activeOrganizationId, read: false },
        data: { read: true },
      });
    } else if (id) {
      await prisma.notification.updateMany({
        where: { id, organizationId: ctx.activeOrganizationId },
        data: { read: true },
      });
    }

    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}
