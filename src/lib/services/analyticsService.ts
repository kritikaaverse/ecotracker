import "server-only";
import {
  DEFAULT_SCENARIO_PARAMETERS,
  DEFAULT_WORKSPACE_SETTINGS,
} from "@/data/demoData";
import { ApiNotFoundError } from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import {
  computeCategoryBreakdown,
  computeDataQualitySummary,
  computeDeterministicInsights,
  computeHotspots,
  computeKpiSummary,
  computeMonthlySeries,
  computeScenarioSimulation,
  getReportingPeriod,
} from "@/lib/domain/emissions";
import {
  mapEmissionFactorToDto,
  mapInitiativeToDto,
  mapOrganizationToDto,
} from "@/lib/domain/mappers";
import {
  listAllPeriodActivitiesForAnalytics,
  listOrganizationActivities,
} from "@/lib/services/activityService";
import type {
  ActivityCategory,
  AuditLogEntry,
  EmissionScope,
  MembershipRole,
  NotificationItem,
  ReportingPeriodId,
  ScenarioParameters,
  VerificationStatus,
  WorkspaceSettings,
} from "@/types/ecotracker";

function buildSettingsDto(
  settingsRow: {
    alertThresholdPct: number;
    intensityTargetPerTonne: number;
    defaultUnitSystem: string;
    notifyWeeklyDigest: boolean;
    notifySpikeAlerts: boolean;
  } | null,
  userRole: MembershipRole,
  actorUser: { name: string; email: string }
): WorkspaceSettings {
  return {
    alertThresholdPct:
      settingsRow?.alertThresholdPct ??
      DEFAULT_WORKSPACE_SETTINGS.alertThresholdPct,
    intensityTargetPerTonne:
      settingsRow?.intensityTargetPerTonne ??
      DEFAULT_WORKSPACE_SETTINGS.intensityTargetPerTonne,
    defaultUnitSystem:
      settingsRow?.defaultUnitSystem === "kilograms"
        ? "kilograms"
        : "metric-tonnes",
    notifyWeeklyDigest:
      settingsRow?.notifyWeeklyDigest ??
      DEFAULT_WORKSPACE_SETTINGS.notifyWeeklyDigest,
    notifySpikeAlerts:
      settingsRow?.notifySpikeAlerts ??
      DEFAULT_WORKSPACE_SETTINGS.notifySpikeAlerts,
    auditorName: actorUser.name,
    auditorRole: userRole,
    auditorEmail: actorUser.email,
  };
}

export async function getOrganizationPeriodAnalytics(
  organizationId: string,
  periodId: ReportingPeriodId,
  userRole: MembershipRole,
  actorUser: { name: string; email: string },
  options: { includeInsights?: boolean; includeInitiatives?: boolean } = {}
) {
  const [orgRow, settingsRow, activitySets, initiativesRows] = await Promise.all([
    prisma.organization.findUnique({ where: { id: organizationId } }),
    options.includeInsights
      ? prisma.organizationSettings.findUnique({ where: { organizationId } })
      : Promise.resolve(null),
    listAllPeriodActivitiesForAnalytics(organizationId, periodId),
    options.includeInitiatives
      ? prisma.reductionInitiative.findMany({
          where: { organizationId },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  if (!orgRow) {
    throw new ApiNotFoundError("Organization not found.");
  }

  const organization = mapOrganizationToDto(orgRow, userRole);
  const period = getReportingPeriod(periodId);
  const settings = buildSettingsDto(settingsRow, userRole, actorUser);
  const { current: periodActivities, previous: comparisonActivities } =
    activitySets;

  const kpi = computeKpiSummary(
    periodActivities,
    comparisonActivities,
    organization,
    period
  );
  const monthlySeries = computeMonthlySeries(
    periodActivities,
    comparisonActivities,
    period
  );
  const categoryBreakdown = computeCategoryBreakdown(periodActivities);
  const hotspots = computeHotspots(periodActivities, comparisonActivities);
  const dataQuality = computeDataQualitySummary(
    periodActivities,
    comparisonActivities
  );
  const insights = options.includeInsights
    ? computeDeterministicInsights(
        periodActivities,
        comparisonActivities,
        kpi,
        categoryBreakdown,
        organization,
        settings.alertThresholdPct
      )
    : [];
  const initiatives = initiativesRows.map(mapInitiativeToDto);

  return {
    organization,
    period,
    settings,
    periodActivities,
    comparisonActivities,
    kpi,
    monthlySeries,
    categoryBreakdown,
    hotspots,
    dataQuality,
    insights,
    initiatives,
  };
}

export async function getOrganizationFilteredCsvData(
  organizationId: string,
  filter: {
    periodId: ReportingPeriodId;
    scope?: "All" | EmissionScope;
    category?: "All" | ActivityCategory;
    verificationStatus?: "All" | VerificationStatus;
    q?: string;
  }
) {
  const [orgRow, listResult] = await Promise.all([
    prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true, slug: true, name: true },
    }),
    listOrganizationActivities({
      organizationId,
      periodId: filter.periodId,
      scope: filter.scope,
      category: filter.category,
      verificationStatus: filter.verificationStatus,
      q: filter.q,
      sortBy: "date-desc",
      page: 1,
      pageSize: 250,
    }),
  ]);

  if (!orgRow) {
    throw new ApiNotFoundError("Organization not found.");
  }

  return {
    organization: orgRow,
    activities: listResult.items,
  };
}

export async function getOrganizationWorkspaceSnapshot(
  organizationId: string,
  periodId: ReportingPeriodId,
  userRole: MembershipRole,
  actorUser: { name: string; email: string }
) {
  const [
    baseAnalytics,
    scenarioRow,
    factorsRows,
    notificationsRows,
    auditRows,
  ] = await Promise.all([
    getOrganizationPeriodAnalytics(organizationId, periodId, userRole, actorUser, {
      includeInsights: true,
      includeInitiatives: true,
    }),
    prisma.plannerScenario.findFirst({
      where: { organizationId, isDefault: true },
    }),
    prisma.emissionFactor.findMany({
      where: {
        isActive: true,
        OR: [{ organizationId: null }, { organizationId }],
      },
      orderBy: [{ category: "asc" }, { effectiveFrom: "desc" }],
    }),
    prisma.notification.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.auditLog.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const scenarioParams: ScenarioParameters = scenarioRow
    ? {
        electricityReductionPct: scenarioRow.electricityReductionPct,
        dieselReductionPct: scenarioRow.dieselReductionPct,
        travelReductionPct: scenarioRow.travelReductionPct,
        wasteReductionPct: scenarioRow.wasteReductionPct,
        renewableElectricityPct: scenarioRow.renewableElectricityPct,
      }
    : DEFAULT_SCENARIO_PARAMETERS;

  const scenarioResult = computeScenarioSimulation(
    baseAnalytics.periodActivities,
    scenarioParams
  );
  const emissionFactors = factorsRows.map(mapEmissionFactorToDto);

  const notifications: NotificationItem[] = notificationsRows.map((n) => ({
    id: n.id,
    title: n.title,
    description: n.description,
    timestamp: n.createdAt.toISOString().slice(0, 10),
    severity:
      n.severity === "warning" || n.severity === "success"
        ? n.severity
        : "info",
    read: n.read,
    href: n.href,
  }));

  const auditLogs: AuditLogEntry[] = auditRows.map((a) => ({
    id: a.id,
    organizationId: a.organizationId,
    actorEmail: a.actorEmail,
    actorName: a.actorName,
    action: a.action,
    entityType: a.entityType,
    entityId: a.entityId,
    beforeState: (a.beforeState as Record<string, unknown> | null) ?? null,
    afterState: (a.afterState as Record<string, unknown> | null) ?? null,
    metadata: (a.metadata as Record<string, unknown> | null) ?? null,
    createdAt: a.createdAt.toISOString(),
  }));

  return {
    ...baseAnalytics,
    scenarioParams,
    scenarioResult,
    emissionFactors,
    notifications,
    auditLogs,
  };
}
