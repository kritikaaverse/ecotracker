import type { NextRequest } from "next/server";
import { DEFAULT_SCENARIO_PARAMETERS } from "@/data/demoData";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { updateOrganizationScenario } from "@/lib/services/governanceService";
import { UpdateScenarioSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("scenario:read");
    const limited = enforceRateLimit(
      request,
      "scenario-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const row = await prisma.plannerScenario.findFirst({
      where: { organizationId: ctx.activeOrganizationId, isDefault: true },
    });

    const scenarioParams = row
      ? {
          electricityReductionPct: row.electricityReductionPct,
          dieselReductionPct: row.dieselReductionPct,
          travelReductionPct: row.travelReductionPct,
          wasteReductionPct: row.wasteReductionPct,
          renewableElectricityPct: row.renewableElectricityPct,
        }
      : DEFAULT_SCENARIO_PARAMETERS;

    return ok({ scenarioParams });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("scenario:manage");
    const limited = enforceRateLimit(
      request,
      "scenario-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const patch = UpdateScenarioSchema.parse(body);

    const scenarioParams = await updateOrganizationScenario(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      patch
    );

    return ok({ scenarioParams });
  } catch (err) {
    return handleApiError(err);
  }
}
