import type { NextRequest } from "next/server";
import { handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import { mapOrganizationToDto } from "@/lib/domain/mappers";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { updateOrganizationProfile } from "@/lib/services/governanceService";
import { UpdateOrganizationSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("org:read");
    const limited = enforceRateLimit(
      request,
      "org-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const memberships = await prisma.organizationMembership.findMany({
      where: { userId: ctx.user.id },
      include: { organization: true },
      orderBy: { createdAt: "asc" },
    });

    const organizations = memberships.map((m) =>
      mapOrganizationToDto(m.organization, m.role)
    );

    return ok({
      activeOrganizationId: ctx.activeOrganizationId,
      organizations,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("org:update");
    const limited = enforceRateLimit(
      request,
      "org-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const patch = UpdateOrganizationSchema.parse(body);

    const organization = await updateOrganizationProfile(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
      },
      patch
    );

    return ok({ organization });
  } catch (err) {
    return handleApiError(err);
  }
}
