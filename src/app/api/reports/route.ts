import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { writeAuditLog } from "@/lib/audit/logger";
import { handleApiError, ok } from "@/lib/api/response";
import { requireAuthContext } from "@/lib/auth/context";
import { buildActivitiesCsv } from "@/lib/domain/emissions";
import { enforceRateLimit } from "@/lib/security/rateLimitHttp";
import {
  getOrganizationFilteredCsvData,
  getOrganizationPeriodAnalytics,
} from "@/lib/services/analyticsService";
import { ReportQuerySchema } from "@/lib/validation/schemas";

export async function GET(request: NextRequest) {
  try {
    const ctx = await requireAuthContext("report:export");
    const limited = enforceRateLimit(
      request,
      "reports-export",
      "export",
      ctx.user.id
    );
    if (limited) return limited;

    const params = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = ReportQuerySchema.parse(params);

    if (query.format === "csv") {
      const csvData = await getOrganizationFilteredCsvData(
        ctx.activeOrganizationId,
        {
          periodId: query.periodId,
          scope: query.scope,
          category: query.category,
          verificationStatus: query.verificationStatus,
          q: query.q,
        }
      );

      await writeAuditLog({
        organizationId: ctx.activeOrganizationId,
        actorId: ctx.user.id,
        actorEmail: ctx.user.email,
        actorName: ctx.user.name,
        action: "EXPORT",
        entityType: "Report",
        entityId: `${ctx.activeOrganizationId}:${query.periodId}:csv`,
        metadata: {
          format: "csv",
          recordCount: csvData.activities.length,
          scopeFilter: query.scope,
          categoryFilter: query.category,
          verificationFilter: query.verificationStatus,
        },
      });

      const csv = buildActivitiesCsv(csvData.activities);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="ecotracker-inventory-${csvData.organization.slug ?? csvData.organization.id}-${query.periodId}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const analytics = await getOrganizationPeriodAnalytics(
      ctx.activeOrganizationId,
      query.periodId,
      ctx.role,
      { name: ctx.user.name, email: ctx.user.email },
      { includeInitiatives: true }
    );

    await writeAuditLog({
      organizationId: ctx.activeOrganizationId,
      actorId: ctx.user.id,
      actorEmail: ctx.user.email,
      actorName: ctx.user.name,
      action: "EXPORT",
      entityType: "Report",
      entityId: `${ctx.activeOrganizationId}:${query.periodId}:json`,
      metadata: {
        format: "json",
        recordCount: analytics.periodActivities.length,
      },
    });

    const recommendedPriorities = [...analytics.hotspots]
      .sort((a, b) => b.tco2e - a.tco2e)
      .slice(0, 3)
      .map((spot, idx) => {
        const matchingInit = analytics.initiatives.find(
          (i) => i.category === spot.key
        );
        return {
          rank: idx + 1,
          hotspot: spot.title,
          scope: spot.scope,
          tco2e: spot.tco2e,
          sharePct: spot.sharePct,
          priorityAction: matchingInit
            ? `${matchingInit.title} (${matchingInit.status}, ${matchingInit.adoptionPct}% rollout)`
            : `Audit ${spot.title.toLowerCase()} metering and model abatement in Reduction Planner.`,
        };
      });

    return ok({
      disclaimer: analytics.organization.isDemo
        ? "Illustrative Demo Report — Not certified for statutory regulatory compliance or filing without externally verified emission factors."
        : "Operational GHG Inventory Export — Not certified for statutory regulatory compliance or third-party assurance unless independently verified.",
      generatedAt: new Date().toISOString(),
      preparedBy: {
        name: ctx.user.name,
        role: ctx.role,
        email: ctx.user.email,
      },
      organization: analytics.organization,
      reportingPeriod: analytics.period,
      executiveSummary: {
        totalTco2e: analytics.kpi.totalTco2e,
        scope1Tco2e: analytics.kpi.scope1Tco2e,
        scope2Tco2e: analytics.kpi.scope2Tco2e,
        scope3Tco2e: analytics.kpi.scope3Tco2e,
        periodOverPeriodDeltaPct: analytics.kpi.hasComparison
          ? analytics.kpi.totalDeltaPct
          : null,
        intensityPerTonne: analytics.kpi.intensityPerTonne,
        intensityPerCr: analytics.kpi.intensityPerCr,
      },
      topCategories: analytics.categoryBreakdown,
      monthlyComparison: analytics.monthlySeries.map((month) => ({
        ...month,
        previousYearTotal: month.comparisonAvailable
          ? month.previousYearTotal
          : null,
      })),
      majorHotspots: analytics.hotspots,
      recommendedReductionPriorities: recommendedPriorities,
      methodologyAndAssumptions: {
        factorClassificationCounts: {
          officiallySourced: analytics.dataQuality.officiallySourcedCount,
          orgDefined: analytics.dataQuality.orgDefinedCount,
          illustrativeDemo: analytics.dataQuality.illustrativeCount,
          userCustom: analytics.dataQuality.customFactorCount,
        },
        verificationStatusCounts: {
          verified: analytics.dataQuality.verifiedCount,
          underReview: analytics.dataQuality.underReviewCount,
          unverified: analytics.dataQuality.unverifiedCount,
          rejected: analytics.dataQuality.rejectedCount,
        },
        note: "Calculations preserve historical emission factor snapshots per record. Regulatory certifications (BRSR/GHG Protocol/CCTS) require independent external assurance.",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
