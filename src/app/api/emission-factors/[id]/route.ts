import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { updateOrganizationEmissionFactor } from "@/lib/services/governanceService";
import {
  IdSchema,
  UpdateEmissionFactorSchema,
} from "@/lib/validation/schemas";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext("factor:manage");
    const limited = enforceRateLimit(
      request,
      "factors-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const { id } = await context.params;
    const factorId = IdSchema.parse(id);
    const body = await parseJsonBody(request);
    const patch = UpdateEmissionFactorSchema.parse(body);

    const factor = await updateOrganizationEmissionFactor(
      ctx.activeOrganizationId,
      factorId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      patch
    );

    return ok({ factor });
  } catch (err) {
    return handleApiError(err);
  }
}
