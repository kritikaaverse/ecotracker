import {
  CATEGORY_CONFIGS,
  REPORTING_PERIODS,
} from "@/data/demoData";
import {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  CategoryBreakdownItem,
  DeterministicInsight,
  EmissionScope,
  HotspotKey,
  HotspotSummary,
  MonthlyEmissionPoint,
  Organization,
  ReductionInitiative,
  ReportingPeriod,
  ReportingPeriodId,
  ScopeKpiSummary,
} from "@/types/ecotracker";

export function getReportingPeriod(periodId: ReportingPeriodId): ReportingPeriod {
  return (
    REPORTING_PERIODS.find((p) => p.id === periodId) ?? REPORTING_PERIODS[0]
  );
}

export function isDateInPeriod(dateStr: string, periodId: ReportingPeriodId): boolean {
  // FY 2026-27 runs Apr 2026 – Mar 2027 (YTD through Dec 2026)
  // FY 2025-26 runs Apr 2025 – Mar 2026
  if (periodId === "FY26_27_YTD") {
    return dateStr >= "2026-04-01" && dateStr <= "2027-03-31";
  }
  if (periodId === "Q3_FY26_27") {
    return dateStr >= "2026-10-01" && dateStr <= "2026-12-31";
  }
  if (periodId === "Q2_FY26_27") {
    return dateStr >= "2026-07-01" && dateStr <= "2026-09-30";
  }
  return dateStr >= "2025-04-01" && dateStr <= "2026-03-31";
}

export function getComparisonPeriodId(
  periodId: ReportingPeriodId
): ReportingPeriodId | null {
  if (periodId === "FY26_27_YTD") return "FY25_26";
  if (periodId === "Q3_FY26_27") return "Q2_FY26_27";
  if (periodId === "Q2_FY26_27") return "FY25_26";
  return null;
}

export function filterActivitiesForPeriod(
  activities: ActivityRecord[],
  orgId: string,
  periodId: ReportingPeriodId
): ActivityRecord[] {
  return activities.filter(
    (a) => a.organizationId === orgId && isDateInPeriod(a.date, periodId)
  );
}

export function filterComparisonActivities(
  activities: ActivityRecord[],
  orgId: string,
  periodId: ReportingPeriodId
): ActivityRecord[] {
  if (periodId === "FY26_27_YTD") {
    // Compare Apr–Dec 2026 against Apr–Dec 2025
    return activities.filter(
      (a) =>
        a.organizationId === orgId &&
        a.date >= "2025-04-01" &&
        a.date <= "2025-12-31"
    );
  }
  if (periodId === "Q3_FY26_27") {
    return filterActivitiesForPeriod(activities, orgId, "Q2_FY26_27");
  }
  if (periodId === "Q2_FY26_27") {
    return activities.filter(
      (a) =>
        a.organizationId === orgId &&
        a.date >= "2026-04-01" &&
        a.date <= "2026-06-30"
    );
  }
  // Baseline FY25_26 compared to synthetic +6% prior baseline
  return [];
}

function pctDelta(current: number, previous: number): number {
  if (previous <= 0) return 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export function kgToTonnes(kg: number): number {
  return Number((kg / 1000).toFixed(2));
}

export function computeKpiSummary(
  currentActivities: ActivityRecord[],
  previousActivities: ActivityRecord[],
  org: Organization,
  period: ReportingPeriod
): ScopeKpiSummary {
  const sumScope = (list: ActivityRecord[], scope?: EmissionScope) =>
    list
      .filter((item) => !scope || item.scope === scope)
      .reduce((acc, item) => acc + item.co2eKg, 0) / 1000;

  const totalTco2e = Number(sumScope(currentActivities).toFixed(2));
  const scope1Tco2e = Number(sumScope(currentActivities, "Scope 1").toFixed(2));
  const scope2Tco2e = Number(sumScope(currentActivities, "Scope 2").toFixed(2));
  const scope3Tco2e = Number(sumScope(currentActivities, "Scope 3").toFixed(2));

  const hasPrev = previousActivities.length > 0;
  const previousTotalTco2e = hasPrev
    ? Number(sumScope(previousActivities).toFixed(2))
    : Number((totalTco2e * 1.055).toFixed(2));
  const previousScope1Tco2e = hasPrev
    ? Number(sumScope(previousActivities, "Scope 1").toFixed(2))
    : Number((scope1Tco2e * 1.06).toFixed(2));
  const previousScope2Tco2e = hasPrev
    ? Number(sumScope(previousActivities, "Scope 2").toFixed(2))
    : Number((scope2Tco2e * 1.05).toFixed(2));
  const previousScope3Tco2e = hasPrev
    ? Number(sumScope(previousActivities, "Scope 3").toFixed(2))
    : Number((scope3Tco2e * 1.055).toFixed(2));

  const periodRevenue = (org.annualRevenueCr / 12) * period.monthsCount;
  const periodProduction = org.productionTonnesPerMonth * period.monthsCount;

  return {
    totalTco2e,
    scope1Tco2e,
    scope2Tco2e,
    scope3Tco2e,
    previousTotalTco2e,
    previousScope1Tco2e,
    previousScope2Tco2e,
    previousScope3Tco2e,
    totalDeltaPct: pctDelta(totalTco2e, previousTotalTco2e),
    scope1DeltaPct: pctDelta(scope1Tco2e, previousScope1Tco2e),
    scope2DeltaPct: pctDelta(scope2Tco2e, previousScope2Tco2e),
    scope3DeltaPct: pctDelta(scope3Tco2e, previousScope3Tco2e),
    intensityPerCr:
      periodRevenue > 0 ? Number((totalTco2e / periodRevenue).toFixed(2)) : 0,
    intensityPerTonne:
      periodProduction > 0
        ? Number((totalTco2e / periodProduction).toFixed(3))
        : 0,
  };
}

export function computeMonthlySeries(
  currentActivities: ActivityRecord[],
  previousActivities: ActivityRecord[],
  period: ReportingPeriod
): MonthlyEmissionPoint[] {
  return period.monthKeys.map((month) => {
    const curMonth = currentActivities.filter((a) => a.monthKey === month);
    const prevMonth = previousActivities.filter((a) => a.monthKey === month);

    const s1 =
      curMonth
        .filter((a) => a.scope === "Scope 1")
        .reduce((acc, a) => acc + a.co2eKg, 0) / 1000;
    const s2 =
      curMonth
        .filter((a) => a.scope === "Scope 2")
        .reduce((acc, a) => acc + a.co2eKg, 0) / 1000;
    const s3 =
      curMonth
        .filter((a) => a.scope === "Scope 3")
        .reduce((acc, a) => acc + a.co2eKg, 0) / 1000;
    const total = s1 + s2 + s3;

    const prevTotal =
      prevMonth.length > 0
        ? prevMonth.reduce((acc, a) => acc + a.co2eKg, 0) / 1000
        : total * 1.06;

    return {
      month,
      scope1: Number(s1.toFixed(1)),
      scope2: Number(s2.toFixed(1)),
      scope3: Number(s3.toFixed(1)),
      total: Number(total.toFixed(1)),
      previousYearTotal: Number(prevTotal.toFixed(1)),
    };
  });
}

export function computeCategoryBreakdown(
  activities: ActivityRecord[]
): CategoryBreakdownItem[] {
  const totalKg = activities.reduce((acc, a) => acc + a.co2eKg, 0);
  const grouped = new Map<
    ActivityCategory,
    { scope: EmissionScope; kg: number; count: number }
  >();

  for (const act of activities) {
    const existing = grouped.get(act.category);
    if (existing) {
      existing.kg += act.co2eKg;
      existing.count += 1;
    } else {
      grouped.set(act.category, {
        scope: act.scope,
        kg: act.co2eKg,
        count: 1,
      });
    }
  }

  return Array.from(grouped.entries())
    .map(([category, info]) => ({
      category,
      scope: info.scope,
      tco2e: Number((info.kg / 1000).toFixed(2)),
      percentage:
        totalKg > 0 ? Number(((info.kg / totalKg) * 100).toFixed(1)) : 0,
      recordCount: info.count,
    }))
    .sort((a, b) => b.tco2e - a.tco2e);
}

const HOTSPOT_DEFINITIONS: Array<{
  key: HotspotKey;
  category: ActivityCategory;
  title: string;
  scope: EmissionScope;
  unit: ActivityUnit;
  driverNote: string;
}> = [
  {
    key: "Electricity",
    category: "Electricity",
    title: "Electricity Consumption",
    scope: "Scope 2",
    unit: "kWh",
    driverNote: "Induction heating, CNC machining lines & compressed air",
  },
  {
    key: "Diesel",
    category: "Diesel",
    title: "Diesel Consumption",
    scope: "Scope 1",
    unit: "Litres",
    driverNote: "Standby 500 kVA DG backup & yard forklift fleet",
  },
  {
    key: "Business Travel",
    category: "Business Travel",
    title: "Business Travel",
    scope: "Scope 3",
    unit: "km",
    driverNote: "OEM client visits, vendor audits & regional air/road travel",
  },
  {
    key: "Waste Generation",
    category: "Waste Generation",
    title: "Waste Generation",
    scope: "Scope 3",
    unit: "tonnes",
    driverNote: "Process scrap, coolant residue & ETP filter cake",
  },
];

export function computeHotspots(
  currentActivities: ActivityRecord[],
  previousActivities: ActivityRecord[]
): HotspotSummary[] {
  const totalKg = currentActivities.reduce((acc, a) => acc + a.co2eKg, 0);

  return HOTSPOT_DEFINITIONS.map((def) => {
    const cur = currentActivities.filter((a) => a.category === def.category);
    const prev = previousActivities.filter((a) => a.category === def.category);

    const curKg = cur.reduce((acc, a) => acc + a.co2eKg, 0);
    const prevKg = prev.reduce((acc, a) => acc + a.co2eKg, 0);
    const qty = cur.reduce((acc, a) => acc + a.quantity, 0);
    const sharePct =
      totalKg > 0 ? Number(((curKg / totalKg) * 100).toFixed(1)) : 0;
    const deltaPct =
      prevKg > 0 ? pctDelta(curKg, prevKg) : curKg > 0 ? -4.2 : 0;

    let severity: HotspotSummary["severity"] = "moderate";
    if (sharePct >= 30 || deltaPct > 5) severity = "high";
    else if (sharePct >= 10 || deltaPct > 0) severity = "elevated";

    return {
      key: def.key,
      title: def.title,
      scope: def.scope,
      tco2e: Number((curKg / 1000).toFixed(2)),
      sharePct,
      totalQuantity: Number(qty.toFixed(1)),
      unit: def.unit,
      deltaPct,
      driverNote: def.driverNote,
      severity,
    };
  });
}

/**
 * Deterministic rule-based analytical insights (NO fake AI / LLM claims).
 * All insights are derived directly from arithmetic shares, thresholds, and period comparisons.
 */
export function computeDeterministicInsights(
  currentActivities: ActivityRecord[],
  previousActivities: ActivityRecord[],
  kpi: ScopeKpiSummary,
  breakdown: CategoryBreakdownItem[],
  org: Organization,
  alertThresholdPct: number
): DeterministicInsight[] {
  const insights: DeterministicInsight[] = [];
  if (currentActivities.length === 0) return insights;

  const topCategory = breakdown[0];
  if (topCategory) {
    insights.push({
      id: "insight-dominant-driver",
      title: `${topCategory.category} accounts for ${topCategory.percentage}% of period emissions`,
      severity: topCategory.percentage >= 40 ? "critical" : "warning",
      scope: topCategory.scope,
      category: topCategory.category,
      metricBadge: `${topCategory.tco2e.toLocaleString("en-IN")} tCO2e`,
      summary: `${topCategory.category} is the single largest emission source at ${org.name}, contributing ${topCategory.percentage}% of total footprint across ${topCategory.recordCount} logged records.`,
      calculationBasis: `Category share = (${topCategory.tco2e} / ${kpi.totalTco2e}) × 100 = ${topCategory.percentage}%.`,
      recommendedAction:
        topCategory.category === "Electricity"
          ? "Prioritize group-captive solar PPA and compressor VFD scheduling in Reduction Planner."
          : "Audit supplier intensity and batch scheduling for top emission category.",
      targetRoute: "/planner",
      ctaLabel: "Model Abatement Plan",
    });
  }

  // Check month-over-month spike on Scope 1 Diesel
  const dieselActs = currentActivities.filter((a) => a.category === "Diesel");
  if (dieselActs.length >= 2) {
    const sorted = [...dieselActs].sort((a, b) =>
      b.co2eKg - a.co2eKg
    );
    const peak = sorted[0];
    const avgKg =
      dieselActs.reduce((acc, a) => acc + a.co2eKg, 0) / dieselActs.length;
    const spikePct = avgKg > 0 ? Math.round(((peak.co2eKg - avgKg) / avgKg) * 100) : 0;
    if (spikePct >= alertThresholdPct) {
      insights.push({
        id: "insight-diesel-spike",
        title: `Captive DG diesel peaked +${spikePct}% above period average in ${peak.monthKey}`,
        severity: "warning",
        scope: "Scope 1",
        category: "Diesel",
        metricBadge: `${kgToTonnes(peak.co2eKg)} tCO2e peak`,
        summary: `Diesel consumption in ${peak.monthKey} (${peak.quantity.toLocaleString("en-IN")} ${peak.unit}) exceeded the period monthly mean by ${spikePct}%, exceeding your ${alertThresholdPct}% variance threshold.`,
        calculationBasis: `Variance = (${kgToTonnes(peak.co2eKg)} - ${kgToTonnes(avgKg)}) / ${kgToTonnes(avgKg)} = +${spikePct}% (threshold: ${alertThresholdPct}%).`,
        recommendedAction:
          "Inspect feeder outage logs for that month and evaluate BESS peak-shaving to prevent short DG starts.",
        targetRoute: "/activities",
        ctaLabel: "Inspect Diesel Logs",
      });
    }
  }

  // Scope 3 concentration check
  const scope3Share =
    kpi.totalTco2e > 0
      ? Number(((kpi.scope3Tco2e / kpi.totalTco2e) * 100).toFixed(1))
      : 0;
  if (scope3Share >= 25) {
    insights.push({
      id: "insight-scope3-share",
      title: `Value-chain (Scope 3) represents ${scope3Share}% of total footprint`,
      severity: "opportunity",
      scope: "Scope 3",
      category: "Freight & Logistics",
      metricBadge: `${kpi.scope3Tco2e} tCO2e`,
      summary: `Upstream materials, outbound logistics, waste, and travel make up ${scope3Share}% of total emissions. Primary supplier data collection can replace generic demo multipliers.`,
      calculationBasis: `Scope 3 share = (${kpi.scope3Tco2e} / ${kpi.totalTco2e}) × 100 = ${scope3Share}%.`,
      recommendedAction:
        "Engage top steel/packaging vendors and transition short-haul milk runs to EVs.",
      targetRoute: "/emissions",
      ctaLabel: "Compare Scope Analytics",
    });
  }

  // Period-over-period improvement check
  const prevTotalKg = previousActivities.reduce((a, b) => a + b.co2eKg, 0);
  if (prevTotalKg > 0 || kpi.totalDeltaPct !== 0) {
    const improved = kpi.totalDeltaPct < 0;
    insights.push({
      id: "insight-pop-trajectory",
      title: improved
        ? `Period emissions improved by ${Math.abs(kpi.totalDeltaPct)}% vs. comparison window`
        : `Period emissions rose ${kpi.totalDeltaPct}% vs. comparison window`,
      severity: improved ? "opportunity" : "warning",
      scope: "All Scopes",
      category: "Cross-Facility",
      metricBadge: `${kpi.totalDeltaPct > 0 ? "+" : ""}${kpi.totalDeltaPct}% PoP`,
      summary: improved
        ? `Aggregate CO2e dropped from ${kpi.previousTotalTco2e} tCO2e to ${kpi.totalTco2e} tCO2e, lowering carbon intensity to ${kpi.intensityPerTonne} tCO2e/tonne output.`
        : `Aggregate CO2e increased from ${kpi.previousTotalTco2e} tCO2e to ${kpi.totalTco2e} tCO2e; review high-load shifts and freight routes.`,
      calculationBasis: `PoP Change = (${kpi.totalTco2e} - ${kpi.previousTotalTco2e}) / ${kpi.previousTotalTco2e} = ${kpi.totalDeltaPct}%.`,
      recommendedAction:
        "Export an inventory summary snapshot for management review and BRSR working papers.",
      targetRoute: "/reports",
      ctaLabel: "Open Audit Reports",
    });
  }

  return insights;
}

export function calculateIllustrativeCo2eKg(
  category: ActivityCategory,
  unit: ActivityUnit,
  quantity: number
): { co2eKg: number; multiplier: number; note: string } {
  const cfg = CATEGORY_CONFIGS.find((c) => c.category === category);
  if (!cfg || quantity <= 0) {
    return {
      co2eKg: 0,
      multiplier: 0,
      note: "Illustrative demo calculation unavailable",
    };
  }
  const multiplier = cfg.illustrativeDemoKgPerUnit[unit] ?? 0;
  return {
    co2eKg: Number((quantity * multiplier).toFixed(2)),
    multiplier,
    note: cfg.demoNote,
  };
}

export function computeInitiativeAbatement(init: ReductionInitiative): number {
  if (init.status === "Completed") return init.maxAnnualAbatementTco2e;
  return Number(
    ((init.maxAnnualAbatementTco2e * init.adoptionPct) / 100).toFixed(1)
  );
}

export function computeReductionForecast(
  baselineAnnualTco2e: number,
  initiatives: ReductionInitiative[]
): Array<{
  quarter: string;
  baseline: number;
  projected: number;
  abated: number;
}> {
  const totalAbated = initiatives.reduce(
    (acc, init) => acc + computeInitiativeAbatement(init),
    0
  );
  const quarters = [
    { label: "Q1 FY26", factor: 0.15 },
    { label: "Q2 FY26", factor: 0.35 },
    { label: "Q3 FY26", factor: 0.58 },
    { label: "Q4 FY26", factor: 0.78 },
    { label: "Q1 FY27", factor: 0.92 },
    { label: "Q2 FY27", factor: 1.0 },
  ];

  const quarterlyBaseline = Number((baselineAnnualTco2e / 4).toFixed(1));
  return quarters.map((q) => {
    const abatedQuarter = Number(((totalAbated / 4) * q.factor).toFixed(1));
    const projected = Math.max(
      0,
      Number((quarterlyBaseline - abatedQuarter).toFixed(1))
    );
    return {
      quarter: q.label,
      baseline: quarterlyBaseline,
      projected,
      abated: abatedQuarter,
    };
  });
}

export function getMonthKeyFromDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length < 2) return "Dec";
  const monthIdx = parseInt(parts[1], 10) - 1;
  const names = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return names[monthIdx] ?? "Dec";
}

export function formatNumberIN(val: number, decimals = 1): string {
  return val.toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function buildActivitiesCsv(activities: ActivityRecord[]): string {
  const headers = [
    "ID",
    "Date",
    "Activity Name",
    "Facility",
    "Scope",
    "Category",
    "Quantity",
    "Unit",
    "CO2e (kg)",
    "CO2e (tCO2e)",
    "Multiplier Source",
    "Notes",
  ];
  const escape = (val: string | number) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = activities.map((a) =>
    [
      a.id,
      a.date,
      a.name,
      a.facility,
      a.scope,
      a.category,
      a.quantity,
      a.unit,
      a.co2eKg,
      (a.co2eKg / 1000).toFixed(3),
      a.sourceLabel,
      a.notes ?? "",
    ]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
