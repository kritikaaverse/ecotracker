import type { NextRequest } from "next/server";
import { created, handleApiError, ok, parseJsonBody } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  addOrganizationMember,
  listOrganizationMembers,
} from "@/lib/services/governanceService";
import { CreateMemberSchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("members:read");
    const limited = enforceRateLimit(
      request,
      "members-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const members = await listOrganizationMembers(ctx.activeOrganizationId);
    return ok({ members });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("members:manage");
    const limited = enforceRateLimit(
      request,
      "members-write",
      "write",
      ctx.user.id
    );
    if (limited) return limited;

    const body = await parseJsonBody(request);
    const input = CreateMemberSchema.parse(body);

    const member = await addOrganizationMember(
      ctx.activeOrganizationId,
      {
        userId: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
        role: ctx.role,
      },
      input
    );

    return created({ member });
  } catch (err) {
    return handleApiError(err);
  }
}
