import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { updateOrganizationInitiative } from "@/lib/services/governanceService";
import { IdSchema, UpdateInitiativeSchema } from "@/lib/validation/schemas";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext("initiative:manage");
    const limited = enforceRateLimit(
      request,
      "initiatives-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const { id } = await context.params;
    const initiativeId = IdSchema.parse(id);
    const body = await parseJsonBody(request);
    const patch = UpdateInitiativeSchema.parse(body);

    const initiative = await updateOrganizationInitiative(
      ctx.activeOrganizationId,
      initiativeId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      patch
    );

    return ok({ initiative });
  } catch (err) {
    return handleApiError(err);
  }
}
