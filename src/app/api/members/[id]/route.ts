import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { updateOrganizationMemberRole } from "@/lib/services/governanceService";
import { IdSchema, UpdateMemberRoleSchema } from "@/lib/validation/schemas";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext("members:manage");
    const limited = enforceRateLimit(
      request,
      "members-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const { id } = await context.params;
    const membershipId = IdSchema.parse(id);
    const body = await parseJsonBody(request);
    const { role } = UpdateMemberRoleSchema.parse(body);

    const member = await updateOrganizationMemberRole(
      ctx.activeOrganizationId,
      membershipId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
        role: ctx.role,
      },
      role
    );

    return ok({ member });
  } catch (err) {
    return handleApiError(err);
  }
}
