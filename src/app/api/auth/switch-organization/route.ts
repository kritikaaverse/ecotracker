import {
  ApiForbiddenError,
  requireAuthContext,
} from "@/lib/auth/context";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { prisma } from "@/lib/db";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { SwitchOrganizationSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    const ctx = await requireAuthContext();
    const limited = enforceRateLimit(
      request,
      "switch-org",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const { organizationId } = SwitchOrganizationSchema.parse(body);

    const membership = await prisma.organizationMembership.findUnique({
      where: {
        userId_organizationId: {
          userId: ctx.user.id,
          organizationId,
        },
      },
      include: {
        organization: { select: { id: true, name: true, isDemo: true } },
      },
    });

    if (!membership) {
      throw new ApiForbiddenError(
        "You do not have membership access to the requested organization."
      );
    }

    await prisma.session.update({
      where: { id: ctx.sessionId },
      data: { activeOrganizationId: membership.organizationId },
    });

    return ok({
      activeOrganizationId: membership.organizationId,
      role: membership.role,
      organization: membership.organization,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
