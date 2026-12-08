import type { NextRequest } from "next/server";
import { created, handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  createOrganizationEmissionFactor,
  listOrganizationEmissionFactors,
} from "@/lib/services/governanceService";
import { CreateEmissionFactorSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("factor:read");
    const limited = enforceRateLimit(
      request,
      "factors-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const factors = await listOrganizationEmissionFactors(
      ctx.activeOrganizationId
    );
    return ok({ factors });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("factor:manage");
    const limited = enforceRateLimit(
      request,
      "factors-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const input = CreateEmissionFactorSchema.parse(body);

    const factor = await createOrganizationEmissionFactor(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      input
    );

    return created({ factor });
  } catch (err) {
    return handleApiError(err);
  }
}
