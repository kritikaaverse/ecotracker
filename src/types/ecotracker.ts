export type EmissionScope = "Scope 1" | "Scope 2" | "Scope 3";

export type ActivityCategory =
  | "Electricity"
  | "Diesel"
  | "Natural Gas & Fuels"
  | "Business Travel"
  | "Freight & Logistics"
  | "Waste Generation"
  | "Purchased Materials";

export type ActivityUnit = "kWh" | "Litres" | "km" | "kg" | "tonnes" | "SCM";

export type FactorTier =
  | "officially_sourced"
  | "illustrative"
  | "custom";

export type ReportingPeriodId =
  | "FY26_27_YTD"
  | "Q3_FY26_27"
  | "Q2_FY26_27"
  | "FY25_26";

export interface ReportingPeriod {
  id: ReportingPeriodId;
  label: string;
  shortLabel: string;
  dateRangeLabel: string;
  monthsCount: number;
  monthKeys: string[];
  comparisonLabel: string;
}

export interface Organization {
  id: string;
  name: string;
  plantLocation: string;
  state: string;
  sector: string;
  annualRevenueCr: number;
  productionTonnesPerMonth: number;
  employees: number;
  gridRegion: string;
  baselineAnnualTco2e: number;
}

export interface ActivityAuditEntry {
  createdAt: string;
  updatedAt: string;
  lastAction: "Created" | "Updated" | "Seeded Demo";
  responsibleUser: string;
}

export interface ActivityRecord {
  id: string;
  organizationId: string;
  name: string;
  facility: string;
  category: ActivityCategory;
  scope: EmissionScope;
  quantity: number;
  unit: ActivityUnit;
  /** Stored in kgCO2e for precision; displayed in kgCO2e or tCO2e */
  co2eKg: number;
  date: string; // YYYY-MM-DD
  monthKey: string; // e.g. "Apr", "May", ...
  notes?: string;
  isCustomMultiplier?: boolean;
  sourceLabel: string;
  /** Transparency metadata */
  factorTier: FactorTier;
  emissionFactorValue: number; // kgCO2e per unit
  factorUnit: string; // e.g. "kgCO2e / kWh"
  factorSource: string;
  factorYear: string;
  geographicApplicability: string;
  audit: ActivityAuditEntry;
}

export interface MonthlyEmissionPoint {
  month: string;
  scope1: number;
  scope2: number;
  scope3: number;
  total: number;
  previousYearTotal: number;
  comparisonAvailable: boolean;
}

export interface ScopeKpiSummary {
  totalTco2e: number;
  scope1Tco2e: number;
  scope2Tco2e: number;
  scope3Tco2e: number;
  previousTotalTco2e: number;
  previousScope1Tco2e: number;
  previousScope2Tco2e: number;
  previousScope3Tco2e: number;
  hasComparison: boolean;
  scope1ComparisonAvailable: boolean;
  scope2ComparisonAvailable: boolean;
  scope3ComparisonAvailable: boolean;
  totalDeltaPct: number;
  scope1DeltaPct: number;
  scope2DeltaPct: number;
  scope3DeltaPct: number;
  intensityPerCr: number;
  intensityPerTonne: number;
}


export interface CategoryBreakdownItem {
  category: ActivityCategory;
  scope: EmissionScope;
  tco2e: number;
  percentage: number;
  recordCount: number;
}

export type HotspotKey =
  | "Electricity"
  | "Diesel"
  | "Business Travel"
  | "Waste Generation";

export interface HotspotSummary {
  key: HotspotKey;
  title: string;
  scope: EmissionScope;
  tco2e: number;
  sharePct: number;
  totalQuantity: number;
  unit: ActivityUnit;
  deltaPct: number;
  comparisonAvailable: boolean;
  driverNote: string;
  severity: "high" | "elevated" | "moderate";
}

export interface DeterministicInsight {
  id: string;
  title: string;
  severity: "critical" | "warning" | "opportunity";
  scope: EmissionScope | "All Scopes";
  category: ActivityCategory | "Cross-Facility";
  metricBadge: string;
  summary: string;
  calculationBasis: string;
  recommendedAction: string;
  targetRoute: "/activities" | "/planner" | "/emissions" | "/reports";
  ctaLabel: string;
}

export type InitiativeStatus = "Active" | "Planned" | "Completed";

export interface ReductionInitiative {
  id: string;
  organizationId: string;
  title: string;
  category: ActivityCategory;
  targetScope: EmissionScope;
  status: InitiativeStatus;
  adoptionPct: number; // 0 to 100
  maxAnnualAbatementTco2e: number;
  owner: string;
  timeline: string;
  description: string;
}

export interface ScenarioParameters {
  electricityReductionPct: number;
  dieselReductionPct: number;
  travelReductionPct: number;
  wasteReductionPct: number;
  renewableElectricityPct: number;
}

export interface ScenarioSimulationResult {
  baselineTotalTco2e: number;
  projectedTotalTco2e: number;
  savedTco2e: number;
  reductionPct: number;
  scopeImpact: Array<{
    scope: EmissionScope;
    baselineTco2e: number;
    projectedTco2e: number;
    savedTco2e: number;
  }>;
}

export interface DataQualityIssue {
  id: string;
  activityId: string;
  activityName: string;
  issueType:
    | "Missing Information"
    | "Unusual Consumption"
    | "Invalid Unit"
    | "Missing Factor"
    | "Illustrative Multiplier";
  severity: "high" | "medium" | "info";
  detail: string;
  date: string;
}

export interface DataQualitySummary {
  totalRecords: number;
  officiallySourcedCount: number;
  illustrativeCount: number;
  customFactorCount: number;
  missingInfoCount: number;
  unusualValueCount: number;
  invalidUnitCount: number;
  missingFactorCount: number;
  issues: DataQualityIssue[];
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  severity: "warning" | "info" | "success";
  read: boolean;
  href: string;
}

export interface WorkspaceSettings {
  alertThresholdPct: number;
  intensityTargetPerTonne: number;
  defaultUnitSystem: "metric-tonnes" | "kilograms";
  notifyWeeklyDigest: boolean;
  notifySpikeAlerts: boolean;
  auditorName: string;
  auditorRole: string;
  auditorEmail: string;
}
