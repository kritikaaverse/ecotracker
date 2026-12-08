import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { verifyOrganizationActivity } from "@/lib/services/activityService";
import { IdSchema, VerifyActivitySchema } from "@/lib/validation/schemas";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext("activity:verify");
    const limited = enforceRateLimit(
      request,
      "activities-verify",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const { id } = await context.params;
    const activityId = IdSchema.parse(id);
    const body = await parseJsonBody(request);
    const payload = VerifyActivitySchema.parse(body);

    const updated = await verifyOrganizationActivity(
      ctx.activeOrganizationId,
      activityId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      payload
    );

    return ok({ activity: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
