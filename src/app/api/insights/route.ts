import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import { getOrganizationPeriodAnalytics } from "@/lib/services/analyticsService";
import { ReportingPeriodIdEnum } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("activity:read");
    const limited = enforceRateLimit(
      request,
      "insights-read",
      "read",
      ctx.user.id
    );
    if (limited) return limited;

    const periodId = ReportingPeriodIdEnum.parse(
      request.nextUrl.searchParams.get("periodId") ?? "FY26_27_YTD"
    );
    const analytics = await getOrganizationPeriodAnalytics(
      ctx.activeOrganizationId,
      periodId,
      ctx.role,
      { name: ctx.user.name, email: ctx.user.email },
      { includeInsights: true }
    );

    return ok({
      period: analytics.period,
      alertThresholdPct: analytics.settings.alertThresholdPct,
      insights: analytics.insights,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
