import type { NextRequest } from "next/server";
import { created, handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import { mapInitiativeToDto } from "@/lib/domain/mappers";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { createOrganizationInitiative } from "@/lib/services/governanceService";
import { CreateInitiativeSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("initiative:read");
    const limited = enforceRateLimit(
      request,
      "initiatives-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const rows = await prisma.reductionInitiative.findMany({
      where: { organizationId: ctx.activeOrganizationId },
      orderBy: { createdAt: "desc" },
    });

    return ok({ initiatives: rows.map(mapInitiativeToDto) });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("initiative:manage");
    const limited = enforceRateLimit(
      request,
      "initiatives-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const input = CreateInitiativeSchema.parse(body);

    const initiative = await createOrganizationInitiative(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      input
    );

    return created({ initiative });
  } catch (err) {
    return handleApiError(err);
  }
}
