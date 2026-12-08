import { describe, expect, it } from "vitest";
import {
  calculateActivityEmissions,
  computeDataQualitySummary,
  convertCompatibleUnit,
  convertMassUnit,
  filterActivitiesForPeriod,
  filterComparisonActivities,
  isDateInPeriod,
  isValidIsoDate,
  selectEmissionFactor,
} from "@/lib/domain/emissions";
import { canAssignRole, hasPermission } from "@/lib/security/rbac";
import {
  CreateActivitySchema,
  CreateEmissionFactorSchema,
  UpdateOrganizationSchema,
} from "@/lib/validation/schemas";
import type { ActivityRecord, EmissionFactorRecord } from "@/types/ecotracker";

function makeActivity(overrides: Partial<ActivityRecord> = {}): ActivityRecord {
  return {
    id: "act-1",
    organizationId: "org-1",
    name: "Main Plant Grid Electricity",
    facility: "Pune Plant",
    category: "Electricity",
    scope: "Scope 2",
    quantity: 10000,
    unit: "kWh",
    co2eKg: 7200,
    date: "2026-10-15",
    monthKey: "Oct",
    notes: "Meter #101 reading",
    sourceLabel: "Illustrative Demo Multiplier",
    factorTier: "illustrative",
    emissionFactorValue: 0.72,
    factorUnit: "kgCO2e / kWh",
    factorSource: "Demo Grid Reference",
    factorVersion: "1.0",
    factorYear: "FY 2026–27",
    geographicApplicability: "Maharashtra, India",
    verificationStatus: "Unverified",
    audit: {
      createdAt: "2026-10-15",
      updatedAt: "2026-10-15",
      lastAction: "Created",
      responsibleUser: "Kritika",
    },
    ...overrides,
  };
}

describe("Emissions Engine & Unit Conversions", () => {
  it("converts kg and tonnes accurately and rejects negative mass", () => {
    expect(convertMassUnit(2500, "kg", "tonnes")).toBe(2.5);
    expect(convertMassUnit(1.25, "tonnes", "kg")).toBe(1250);
    expect(convertCompatibleUnit(500, "kg", "tonnes")).toBe(0.5);
    expect(() => convertMassUnit(-10, "kg", "tonnes")).toThrow();
    expect(() => convertCompatibleUnit(100, "kWh", "Litres")).toThrow();
  });

  it("calculates emissions deterministically with calculationContext snapshot", () => {
    const result = calculateActivityEmissions({
      category: "Electricity",
      unit: "kWh",
      quantity: 1500,
      factorValue: 0.716,
      factorId: "ef-1",
      factorCode: "CEA_GRID_2025",
      factorVersion: "v20",
      factorTier: "officially_sourced",
      factorSource: "CEA Grid Baseline v20",
    });

    expect(result.co2eKg).toBe(1074);
    expect(result.effectiveFactorValue).toBe(0.716);
    expect(result.effectiveFactorUnit).toBe("kgCO2e / kWh");
    expect(result.calculationContext.factorVersion).toBe("v20");
    expect(result.calculationContext.formula).toContain("1,500 kWh");
    expect(result.calculationContext.formula).toContain("1,074 kgCO2e");
  });

  it("converts kg activity against tonne-based emission factor accurately", () => {
    const result = calculateActivityEmissions({
      category: "Waste Generation",
      unit: "kg",
      quantity: 2500,
      factorValue: 420,
      factorUnit: "kgCO2e / tonne",
      factorTier: "illustrative",
      factorSource: "Demo Waste",
      sourceUnit: "tonnes",
    });

    expect(result.co2eKg).toBe(1050);
    expect(result.calculationContext.normalizedQuantity).toBe(2.5);
  });

  it("rejects invalid category-unit pairs, negative quantities, and zero factors", () => {
    expect(() =>
      calculateActivityEmissions({
        category: "Electricity",
        unit: "Litres",
        quantity: 100,
        factorValue: 0.72,
        factorTier: "illustrative",
        factorSource: "Demo",
      })
    ).toThrow();

    expect(() =>
      calculateActivityEmissions({
        category: "Diesel",
        unit: "Litres",
        quantity: -5,
        factorValue: 2.68,
        factorTier: "illustrative",
        factorSource: "Demo",
      })
    ).toThrow();

    expect(() =>
      calculateActivityEmissions({
        category: "Diesel",
        unit: "Litres",
        quantity: 100,
        factorValue: 0,
        factorTier: "illustrative",
        factorSource: "Demo",
      })
    ).toThrow();
  });
});

describe("Emission Factor Selection & Effective Dates", () => {
  const factors: EmissionFactorRecord[] = [
    {
      id: "ef-illus",
      organizationId: null,
      code: "DEMO_ELEC",
      name: "Demo Elec",
      category: "Electricity",
      scope: "Scope 2",
      unit: "kWh",
      factorValue: 0.72,
      factorUnit: "kgCO2e / kWh",
      tier: "illustrative",
      source: "Demo",
      version: "1.0",
      yearLabel: "FY26",
      geographicScope: "India",
      effectiveFrom: "2025-04-01",
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-org",
      organizationId: "org-1",
      code: "ORG1_ELEC",
      name: "Org 1 Solar Blended",
      category: "Electricity",
      scope: "Scope 2",
      unit: "kWh",
      factorValue: 0.45,
      factorUnit: "kgCO2e / kWh",
      tier: "org_defined",
      source: "Org PPA Audit",
      version: "2.0",
      yearLabel: "FY26",
      geographicScope: "Pune",
      effectiveFrom: "2026-04-01",
      effectiveTo: "2027-03-31",
      isActive: true,
    },
    {
      id: "ef-other-org",
      organizationId: "org-2",
      code: "ORG2_ELEC",
      name: "Org 2 Secret Factor",
      category: "Electricity",
      scope: "Scope 2",
      unit: "kWh",
      factorValue: 0.12,
      factorUnit: "kgCO2e / kWh",
      tier: "org_defined",
      source: "Org 2 PPA",
      version: "1.0",
      yearLabel: "FY26",
      geographicScope: "Chennai",
      effectiveFrom: "2025-04-01",
      effectiveTo: null,
      isActive: true,
    },
  ];

  it("prioritizes org-defined factor within effective date window and isolates other orgs", () => {
    const selectedFY26 = selectEmissionFactor(factors, {
      organizationId: "org-1",
      category: "Electricity",
      unit: "kWh",
      activityDate: "2026-08-15",
    });
    expect(selectedFY26?.id).toBe("ef-org");

    // Outside org factor effectiveFrom -> falls back to global illustrative factor
    const selectedFY25 = selectEmissionFactor(factors, {
      organizationId: "org-1",
      category: "Electricity",
      unit: "kWh",
      activityDate: "2025-08-15",
    });
    expect(selectedFY25?.id).toBe("ef-illus");

    // Org 3 must never receive Org 1 or Org 2 factors
    const selectedOrg3 = selectEmissionFactor(factors, {
      organizationId: "org-3",
      category: "Electricity",
      unit: "kWh",
      activityDate: "2026-08-15",
    });
    expect(selectedOrg3?.id).toBe("ef-illus");
  });
});

describe("Date & Reporting Period Logic", () => {
  it("validates real calendar dates and rejects nonexistent dates", () => {
    expect(isValidIsoDate("2026-02-28")).toBe(true);
    expect(isValidIsoDate("2026-02-30")).toBe(false);
    expect(isValidIsoDate("2026-13-01")).toBe(false);
    expect(isValidIsoDate("not-a-date")).toBe(false);
  });

  it("enforces reporting period boundaries and comparison windows", () => {
    expect(isDateInPeriod("2026-10-01", "Q3_FY26_27")).toBe(true);
    expect(isDateInPeriod("2026-09-30", "Q3_FY26_27")).toBe(false);
    expect(isDateInPeriod("2026-07-15", "Q2_FY26_27")).toBe(true);

    const acts = [
      makeActivity({ id: "a1", date: "2026-10-10" }),
      makeActivity({ id: "a2", date: "2026-08-10" }),
      makeActivity({ id: "a3", date: "2025-10-10" }),
      makeActivity({ id: "a4", organizationId: "org-other", date: "2026-10-10" }),
    ];

    expect(filterActivitiesForPeriod(acts, "org-1", "Q3_FY26_27").map((a) => a.id)).toEqual(["a1"]);
    expect(filterComparisonActivities(acts, "org-1", "Q3_FY26_27").map((a) => a.id)).toEqual(["a2"]);
    expect(filterComparisonActivities(acts, "org-1", "FY26_27_YTD").map((a) => a.id)).toEqual(["a3"]);
  });
});

describe("Data Validation & Anomaly Detection", () => {
  it("rejects invalid payloads, mismatched units, and unexpected fields", () => {
    const badUnit = CreateActivitySchema.safeParse({
      name: "Electricity Reading",
      category: "Electricity",
      unit: "Litres",
      quantity: 100,
      date: "2026-11-01",
      factorTier: "illustrative",
    });
    expect(badUnit.success).toBe(false);

    const massAssignment = CreateActivitySchema.safeParse({
      name: "Electricity Reading",
      category: "Electricity",
      unit: "kWh",
      quantity: 100,
      date: "2026-11-01",
      factorTier: "illustrative",
      organizationId: "org-victim",
      co2eKg: 1,
    });
    expect(massAssignment.success).toBe(false);

    const badFactorDateRange = CreateEmissionFactorSchema.safeParse({
      name: "Grid Factor",
      category: "Electricity",
      unit: "kWh",
      factorValue: 0.7,
      tier: "org_defined",
      source: "CEA",
      yearLabel: "FY26",
      geographicScope: "India",
      effectiveFrom: "2026-05-01",
      effectiveTo: "2026-04-01",
    });
    expect(badFactorDateRange.success).toBe(false);

    const badOrgPatch = UpdateOrganizationSchema.safeParse({
      name: "Valid Name",
      isDemo: false,
    });
    expect(badOrgPatch.success).toBe(false);
  });

  it("detects duplicates, missing notes, extreme period jumps, and outliers", () => {
    const current = [
      makeActivity({ id: "c1", date: "2026-10-01", quantity: 1000, co2eKg: 720 }),
      makeActivity({ id: "c2", date: "2026-10-01", quantity: 1000, co2eKg: 720 }), // duplicate
      makeActivity({ id: "c3", date: "2026-11-01", quantity: 1050, co2eKg: 756 }),
      makeActivity({
        id: "c4",
        date: "2026-12-01",
        quantity: 3500,
        co2eKg: 2520,
        notes: undefined,
      }), // spike + jump + missing notes
    ];
    const previous = [
      makeActivity({ id: "p1", date: "2025-10-01", quantity: 1000, co2eKg: 720 }),
    ];

    const summary = computeDataQualitySummary(current, previous);
    expect(summary.duplicateCount).toBe(1);
    expect(summary.missingInfoCount).toBe(1);
    expect(summary.unusualValueCount).toBeGreaterThanOrEqual(1);
    expect(summary.extremeJumpCount).toBeGreaterThanOrEqual(1);
    expect(summary.issues.some((i) => i.issueType === "Duplicate Entry")).toBe(true);
    expect(summary.issues.some((i) => i.issueType === "Extreme Period Jump")).toBe(true);
  });
});

describe("RBAC Permission Checks", () => {
  it("enforces explicit role permissions and role assignment hierarchy", () => {
    expect(hasPermission("OWNER", "members:manage_admins")).toBe(true);
    expect(hasPermission("ADMIN", "activity:verify")).toBe(true);
    expect(hasPermission("ADMIN", "members:manage_admins")).toBe(false);
    expect(hasPermission("ANALYST", "activity:create")).toBe(true);
    expect(hasPermission("ANALYST", "activity:delete")).toBe(false);
    expect(hasPermission("ANALYST", "activity:verify")).toBe(false);
    expect(hasPermission("VIEWER", "activity:read")).toBe(true);
    expect(hasPermission("VIEWER", "activity:create")).toBe(false);

    expect(canAssignRole("ADMIN", "VIEWER", "ANALYST")).toBe(true);
    expect(canAssignRole("ADMIN", "VIEWER", "OWNER")).toBe(false);
    expect(canAssignRole("ADMIN", "OWNER", "VIEWER")).toBe(false);
    expect(canAssignRole("OWNER", "ADMIN", "OWNER")).toBe(true);
  });
});
