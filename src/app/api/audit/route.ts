import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { listOrganizationAuditLogs } from "@/lib/services/governanceService";
import { PaginationQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("audit:read");
    const limited = enforceRateLimit(
      request,
      "audit-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const { page, pageSize } = PaginationQuerySchema.parse(params);

    const result = await listOrganizationAuditLogs(
      ctx.activeOrganizationId,
      page,
      pageSize
    );

    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
