import type { NextRequest } from "next/server";
import { created, handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  createOrganizationActivity,
  listOrganizationActivities,
} from "@/lib/services/activityService";
import {
  ActivityQuerySchema,
  CreateActivitySchema,
} from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("activity:read");
    const limited = enforceRateLimit(
      request,
      "activities-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = ActivityQuerySchema.parse(params);

    const result = await listOrganizationActivities({
      organizationId: ctx.activeOrganizationId,
      ...query,
    });

    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("activity:create");
    const limited = enforceRateLimit(
      request,
      "activities-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const input = CreateActivitySchema.parse(body);

    const record = await createOrganizationActivity(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      input
    );

    return created({ activity: record });
  } catch (err) {
    return handleApiError(err);
  }
}
