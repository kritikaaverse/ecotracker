import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  deleteOrganizationActivity,
  updateOrganizationActivity,
} from "@/lib/services/activityService";
import { IdSchema, UpdateActivitySchema } from "@/lib/validation/schemas";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext("activity:update");
    const limited = enforceRateLimit(
      request,
      "activities-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const { id } = await context.params;
    const activityId = IdSchema.parse(id);
    const body = await parseJsonBody(request);
    const patch = UpdateActivitySchema.parse(body);

    const updated = await updateOrganizationActivity(
      ctx.activeOrganizationId,
      activityId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      patch
    );

    return ok({ activity: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireAuthContext("activity:delete");
    const limited = enforceRateLimit(
      request,
      "activities-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const { id } = await context.params;
    const activityId = IdSchema.parse(id);

    await deleteOrganizationActivity(ctx.activeOrganizationId, activityId, {
      userId: ctx.user.id,
      email: ctx.user.email,
      name: ctx.user.name,
    });

    return ok({ deleted: true, id: activityId });
  } catch (err) {
    return handleApiError(err);
  }
}
