import {
  CATEGORY_CONFIGS,
  REPORTING_PERIODS,
} from "@/data/demoData";
import {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  CategoryBreakdownItem,
  DataQualityIssue,
  DataQualitySummary,
  DeterministicInsight,
  EmissionScope,
  HotspotKey,
  HotspotSummary,
  MonthlyEmissionPoint,
  Organization,
  ReductionInitiative,
  ReportingPeriod,
  ReportingPeriodId,
  ScenarioParameters,
  ScenarioSimulationResult,
  ScopeKpiSummary,
} from "@/types/ecotracker";

export function getReportingPeriod(periodId: ReportingPeriodId): ReportingPeriod {
  return (
    REPORTING_PERIODS.find((p) => p.id === periodId) ?? REPORTING_PERIODS[0]
  );
}

export function isDateInPeriod(dateStr: string, periodId: ReportingPeriodId): boolean {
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
  return [];
}

function pctDelta(current: number, previous: number): number {
  if (previous <= 0) return 0;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export function kgToTonnes(kg: number): number {
  return Number((kg / 1000).toFixed(3));
}

export function convertMassUnit(
  value: number,
  from: "kg" | "tonnes",
  to: "kg" | "tonnes"
): number {
  if (from === to) return value;
  if (from === "kg" && to === "tonnes") return Number((value / 1000).toFixed(6));
  return Number((value * 1000).toFixed(3));
}

export function formatFactorUnit(unit: ActivityUnit): string {
  const singular =
    unit === "Litres" ? "Litre" : unit === "tonnes" ? "tonne" : unit;
  return `kgCO2e / ${singular}`;
}

export function buildCalculationFormula(record: ActivityRecord): string {
  const qtyStr = record.quantity.toLocaleString("en-IN");
  const factorStr = record.emissionFactorValue.toLocaleString("en-IN", {
    maximumFractionDigits: 4,
  });
  const kgStr = record.co2eKg.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
  const tStr = (record.co2eKg / 1000).toFixed(3);
  return `${qtyStr} ${record.unit} × ${factorStr} ${record.factorUnit} = ${kgStr} kgCO2e (${tStr} tCO2e)`;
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

  const hasComparison = previousActivities.length > 0;
  const previousTotalTco2e = hasComparison
    ? Number(sumScope(previousActivities).toFixed(2))
    : 0;
  const previousScope1Tco2e = hasComparison
    ? Number(sumScope(previousActivities, "Scope 1").toFixed(2))
    : 0;
  const previousScope2Tco2e = hasComparison
    ? Number(sumScope(previousActivities, "Scope 2").toFixed(2))
    : 0;
  const previousScope3Tco2e = hasComparison
    ? Number(sumScope(previousActivities, "Scope 3").toFixed(2))
    : 0;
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
    hasComparison,
    scope1ComparisonAvailable: previousActivities.some((item) => item.scope === "Scope 1"),
    scope2ComparisonAvailable: previousActivities.some((item) => item.scope === "Scope 2"),
    scope3ComparisonAvailable: previousActivities.some((item) => item.scope === "Scope 3"),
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
        : 0;

    return {
      month,
      scope1: Number(s1.toFixed(1)),
      scope2: Number(s2.toFixed(1)),
      scope3: Number(s3.toFixed(1)),
      total: Number(total.toFixed(1)),
      previousYearTotal: Number(prevTotal.toFixed(1)),
      comparisonAvailable: prevMonth.length > 0,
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
    const comparisonAvailable = prev.length > 0;
    const deltaPct = comparisonAvailable ? pctDelta(curKg, prevKg) : 0;

    let severity: HotspotSummary["severity"] = "moderate";
    if (sharePct >= 30 || (comparisonAvailable && deltaPct > 5)) severity = "high";
    else if (sharePct >= 10 || (comparisonAvailable && deltaPct > 0)) severity = "elevated";

    return {
      key: def.key,
      title: def.title,
      scope: def.scope,
      tco2e: Number((curKg / 1000).toFixed(2)),
      sharePct,
      totalQuantity: Number(qty.toFixed(1)),
      unit: def.unit,
      deltaPct,
      comparisonAvailable,
      driverNote: def.driverNote,
      severity,
    };
  });
}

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
          ? "Prioritize renewable electricity adoption and compressor VFD scheduling in Reduction Planner."
          : "Audit supplier intensity and batch scheduling for top emission category.",
      targetRoute: "/planner",
      ctaLabel: "Run Scenario Simulator",
    });
  }

  const dieselActs = currentActivities.filter((a) => a.category === "Diesel");
  if (dieselActs.length >= 2) {
    const sorted = [...dieselActs].sort((a, b) => b.co2eKg - a.co2eKg);
    const peak = sorted[0];
    const avgKg =
      dieselActs.reduce((acc, a) => acc + a.co2eKg, 0) / dieselActs.length;
    const spikePct =
      avgKg > 0 ? Math.round(((peak.co2eKg - avgKg) / avgKg) * 100) : 0;
    if (spikePct >= alertThresholdPct) {
      insights.push({
        id: "insight-diesel-spike",
        title: `Captive DG diesel peaked +${spikePct}% above period average in ${peak.monthKey}`,
        severity: "warning",
        scope: "Scope 1",
        category: "Diesel",
        metricBadge: `${kgToTonnes(peak.co2eKg).toFixed(2)} tCO2e peak`,
        summary: `Diesel consumption in ${peak.monthKey} (${peak.quantity.toLocaleString("en-IN")} ${peak.unit}) exceeded the period monthly mean by ${spikePct}%, exceeding your ${alertThresholdPct}% variance threshold.`,
        calculationBasis: `Variance = (${kgToTonnes(peak.co2eKg).toFixed(2)} - ${kgToTonnes(avgKg).toFixed(2)}) / ${kgToTonnes(avgKg).toFixed(2)} = +${spikePct}% (threshold: ${alertThresholdPct}%).`,
        recommendedAction:
          "Inspect feeder outage logs for that month and evaluate BESS peak-shaving to prevent short DG starts.",
        targetRoute: "/activities",
        ctaLabel: "Inspect Diesel Logs",
      });
    }
  }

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
      summary: `Upstream materials, outbound logistics, waste, and travel make up ${scope3Share}% of total emissions. Replacing illustrative multipliers with primary supplier factors improves audit precision.`,
      calculationBasis: `Scope 3 share = (${kpi.scope3Tco2e} / ${kpi.totalTco2e}) × 100 = ${scope3Share}%.`,
      recommendedAction:
        "Engage top vendors for primary data and transition short-haul milk runs.",
      targetRoute: "/emissions",
      ctaLabel: "Compare Scope Analytics",
    });
  }

  const prevTotalKg = previousActivities.reduce((a, b) => a + b.co2eKg, 0);
  if (kpi.hasComparison && prevTotalKg > 0) {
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
        "Generate an executive report snapshot for management review.",
      targetRoute: "/reports",
      ctaLabel: "Open Executive Report",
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

/**
 * Deterministic What-If Scenario Simulator:
 * Computes projected emissions directly from the organization's actual period activities.
 */
export function computeScenarioSimulation(
  activities: ActivityRecord[],
  params: ScenarioParameters
): ScenarioSimulationResult {
  const scopeBaseline: Record<EmissionScope, number> = {
    "Scope 1": 0,
    "Scope 2": 0,
    "Scope 3": 0,
  };
  const scopeProjected: Record<EmissionScope, number> = {
    "Scope 1": 0,
    "Scope 2": 0,
    "Scope 3": 0,
  };

  for (const act of activities) {
    const baseT = act.co2eKg / 1000;
    scopeBaseline[act.scope] += baseT;

    let factor = 1;
    if (act.category === "Electricity") {
      const demandFactor = 1 - Math.min(100, Math.max(0, params.electricityReductionPct)) / 100;
      const renewableFactor = 1 - Math.min(100, Math.max(0, params.renewableElectricityPct)) / 100;
      factor = demandFactor * renewableFactor;
    } else if (act.category === "Diesel") {
      factor = 1 - Math.min(100, Math.max(0, params.dieselReductionPct)) / 100;
    } else if (act.category === "Business Travel") {
      factor = 1 - Math.min(100, Math.max(0, params.travelReductionPct)) / 100;
    } else if (act.category === "Waste Generation") {
      factor = 1 - Math.min(100, Math.max(0, params.wasteReductionPct)) / 100;
    }

    scopeProjected[act.scope] += baseT * factor;
  }

  const baselineTotalTco2e = Number(
    (scopeBaseline["Scope 1"] + scopeBaseline["Scope 2"] + scopeBaseline["Scope 3"]).toFixed(2)
  );
  const projectedTotalTco2e = Number(
    (scopeProjected["Scope 1"] + scopeProjected["Scope 2"] + scopeProjected["Scope 3"]).toFixed(2)
  );
  const savedTco2e = Number(
    Math.max(0, baselineTotalTco2e - projectedTotalTco2e).toFixed(2)
  );
  const reductionPct =
    baselineTotalTco2e > 0
      ? Number(((savedTco2e / baselineTotalTco2e) * 100).toFixed(1))
      : 0;

  const scopes: EmissionScope[] = ["Scope 1", "Scope 2", "Scope 3"];
  const scopeImpact = scopes.map((scope) => {
    const b = Number(scopeBaseline[scope].toFixed(2));
    const p = Number(scopeProjected[scope].toFixed(2));
    return {
      scope,
      baselineTco2e: b,
      projectedTco2e: p,
      savedTco2e: Number(Math.max(0, b - p).toFixed(2)),
    };
  });

  return {
    baselineTotalTco2e,
    projectedTotalTco2e,
    savedTco2e,
    reductionPct,
    scopeImpact,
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

/**
 * Deterministic Data Quality Analyzer
 */
export function computeDataQualitySummary(
  activities: ActivityRecord[]
): DataQualitySummary {
  const issues: DataQualityIssue[] = [];
  let officiallySourcedCount = 0;
  let illustrativeCount = 0;
  let customFactorCount = 0;
  let missingInfoCount = 0;
  let unusualValueCount = 0;
  let invalidUnitCount = 0;
  let missingFactorCount = 0;

  // Compute category averages for outlier detection
  const categoryStats = new Map<ActivityCategory, { sum: number; count: number }>();
  for (const act of activities) {
    const prev = categoryStats.get(act.category);
    if (prev) {
      prev.sum += act.quantity;
      prev.count += 1;
    } else {
      categoryStats.set(act.category, { sum: act.quantity, count: 1 });
    }
  }

  for (const act of activities) {
    if (act.factorTier === "officially_sourced") officiallySourcedCount += 1;
    else if (act.factorTier === "custom") customFactorCount += 1;
    else illustrativeCount += 1;

    // 1. Missing information
    if (!act.notes?.trim() || !act.facility?.trim()) {
      missingInfoCount += 1;
      issues.push({
        id: `dq-missing-${act.id}`,
        activityId: act.id,
        activityName: act.name,
        issueType: "Missing Information",
        severity: "medium",
        detail: !act.notes?.trim()
          ? "Operational notes / meter reference missing."
          : "Facility identifier is blank.",
        date: act.date,
      });
    }

    // 2. Invalid units
    const cfg = CATEGORY_CONFIGS.find((c) => c.category === act.category);
    if (!cfg || !cfg.allowedUnits.includes(act.unit)) {
      invalidUnitCount += 1;
      issues.push({
        id: `dq-unit-${act.id}`,
        activityId: act.id,
        activityName: act.name,
        issueType: "Invalid Unit",
        severity: "high",
        detail: `Unit "${act.unit}" is not standard for ${act.category}.`,
        date: act.date,
      });
    }

    // 3. Missing emission factor
    if (act.emissionFactorValue <= 0 || act.co2eKg <= 0) {
      missingFactorCount += 1;
      issues.push({
        id: `dq-factor-${act.id}`,
        activityId: act.id,
        activityName: act.name,
        issueType: "Missing Factor",
        severity: "high",
        detail: "Emission factor or resulting CO2e is zero/missing.",
        date: act.date,
      });
    }

    // 4. Unusual consumption values (>= 35% above category average when >= 3 records exist)
    const stats = categoryStats.get(act.category);
    if (stats && stats.count >= 3) {
      const mean = stats.sum / stats.count;
      if (act.quantity <= 0 || act.quantity > mean * 1.35) {
        unusualValueCount += 1;
        const pctAbove =
          mean > 0 ? Math.round(((act.quantity - mean) / mean) * 100) : 0;
        issues.push({
          id: `dq-outlier-${act.id}`,
          activityId: act.id,
          activityName: act.name,
          issueType: "Unusual Consumption",
          severity: "medium",
          detail:
            act.quantity <= 0
              ? "Zero or negative consumption logged."
              : `Quantity (${act.quantity.toLocaleString("en-IN")} ${act.unit}) is +${pctAbove}% above category mean.`,
          date: act.date,
        });
      }
    }
  }

  return {
    totalRecords: activities.length,
    officiallySourcedCount,
    illustrativeCount,
    customFactorCount,
    missingInfoCount,
    unusualValueCount,
    invalidUnitCount,
    missingFactorCount,
    issues,
  };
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
    "Emission Factor",
    "Factor Unit",
    "Factor Tier",
    "Factor Source",
    "Factor Year",
    "Geography",
    "CO2e (kg)",
    "CO2e (tCO2e)",
    "Audit Created",
    "Audit Updated",
    "Last Action",
    "Responsible User",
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
      a.emissionFactorValue,
      a.factorUnit,
      a.factorTier,
      a.factorSource,
      a.factorYear,
      a.geographicApplicability,
      a.co2eKg,
      (a.co2eKg / 1000).toFixed(3),
      a.audit.createdAt,
      a.audit.updatedAt,
      a.audit.lastAction,
      a.audit.responsibleUser,
      a.notes ?? "",
    ]
      .map(escape)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}
