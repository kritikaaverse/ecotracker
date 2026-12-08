import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_SCENARIO_PARAMETERS,
  DEFAULT_WORKSPACE_SETTINGS,
  DEMO_ORGANIZATIONS,
  INITIAL_DEMO_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_REDUCTION_INITIATIVES,
  REPORTING_PERIODS,
} from "../src/data/demoData";
import {
  calculateActivityEmissions,
  getPeriodDateBoundaries,
} from "../src/lib/domain/emissions";
import {
  CATEGORY_TO_PRISMA,
  INITIATIVE_STATUS_TO_PRISMA,
  SCOPE_TO_PRISMA,
  TIER_TO_PRISMA,
  UNIT_TO_PRISMA,
} from "../src/lib/domain/mappers";
import { hashPassword } from "../src/lib/security/password";

const prisma = new PrismaClient();

async function main() {
  const seedPassword =
    process.env.DEMO_SEED_PASSWORD?.trim() || "EcoTracker!Demo2026";
  const passwordHash = await hashPassword(seedPassword);

  console.log("Seeding EcoTracker PostgreSQL database...");
  await prisma.$connect();

  // 1. Seed Users
  const usersData = [
    {
      id: "user-kritika-owner",
      email: "kritika@ecoforge-demo.in",
      name: "Kritika",
      passwordHash,
    },
    {
      id: "user-admin-ecoforge",
      email: "admin@ecoforge-demo.in",
      name: "A. Kulkarni (Admin)",
      passwordHash,
    },
    {
      id: "user-analyst-ecoforge",
      email: "analyst@ecoforge-demo.in",
      name: "R. Deshmukh (Analyst)",
      passwordHash,
    },
    {
      id: "user-viewer-ecoforge",
      email: "viewer@ecoforge-demo.in",
      name: "M. Joshi (Viewer)",
      passwordHash,
    },
    {
      id: "user-vindhya-owner",
      email: "owner@vindhya-demo.in",
      name: "H. Patel (Vindhya Owner)",
      passwordHash,
    },
  ];

  for (const u of usersData) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, isActive: true },
      create: u,
    });
  }

  // 2. Seed Organizations, Settings, Reporting Periods, and Default Scenarios
  for (const org of DEMO_ORGANIZATIONS) {
    await prisma.organization.upsert({
      where: { id: org.id },
      update: {
        name: org.name,
        plantLocation: org.plantLocation,
        state: org.state,
        sector: org.sector,
        annualRevenueCr: org.annualRevenueCr,
        productionTonnesPerMonth: org.productionTonnesPerMonth,
        employees: org.employees,
        gridRegion: org.gridRegion,
        baselineAnnualTco2e: org.baselineAnnualTco2e,
        isDemo: true,
      },
      create: {
        id: org.id,
        slug: org.id,
        name: org.name,
        plantLocation: org.plantLocation,
        state: org.state,
        sector: org.sector,
        annualRevenueCr: org.annualRevenueCr,
        productionTonnesPerMonth: org.productionTonnesPerMonth,
        employees: org.employees,
        gridRegion: org.gridRegion,
        baselineAnnualTco2e: org.baselineAnnualTco2e,
        isDemo: true,
      },
    });

    await prisma.organizationSettings.upsert({
      where: { organizationId: org.id },
      update: {},
      create: {
        organizationId: org.id,
        alertThresholdPct: DEFAULT_WORKSPACE_SETTINGS.alertThresholdPct,
        intensityTargetPerTonne:
          DEFAULT_WORKSPACE_SETTINGS.intensityTargetPerTonne,
        defaultUnitSystem: DEFAULT_WORKSPACE_SETTINGS.defaultUnitSystem,
        notifyWeeklyDigest: DEFAULT_WORKSPACE_SETTINGS.notifyWeeklyDigest,
        notifySpikeAlerts: DEFAULT_WORKSPACE_SETTINGS.notifySpikeAlerts,
      },
    });

    await prisma.plannerScenario.upsert({
      where: {
        organizationId_name: {
          organizationId: org.id,
          name: "Active Scenario",
        },
      },
      update: {},
      create: {
        organizationId: org.id,
        name: "Active Scenario",
        isDefault: true,
        electricityReductionPct:
          DEFAULT_SCENARIO_PARAMETERS.electricityReductionPct,
        dieselReductionPct: DEFAULT_SCENARIO_PARAMETERS.dieselReductionPct,
        travelReductionPct: DEFAULT_SCENARIO_PARAMETERS.travelReductionPct,
        wasteReductionPct: DEFAULT_SCENARIO_PARAMETERS.wasteReductionPct,
        renewableElectricityPct:
          DEFAULT_SCENARIO_PARAMETERS.renewableElectricityPct,
      },
    });

    for (const rp of REPORTING_PERIODS) {
      const dates = getPeriodDateBoundaries(rp.id);
      await prisma.reportingPeriod.upsert({
        where: {
          organizationId_code: {
            organizationId: org.id,
            code: rp.id,
          },
        },
        update: {
          label: rp.label,
          shortLabel: rp.shortLabel,
          dateRangeLabel: rp.dateRangeLabel,
          monthsCount: rp.monthsCount,
          monthKeys: rp.monthKeys,
          comparisonLabel: rp.comparisonLabel,
        },
        create: {
          organizationId: org.id,
          code: rp.id,
          label: rp.label,
          shortLabel: rp.shortLabel,
          dateRangeLabel: rp.dateRangeLabel,
          startDate: new Date(`${dates.start}T00:00:00.000Z`),
          endDate: new Date(`${dates.end}T00:00:00.000Z`),
          monthsCount: rp.monthsCount,
          monthKeys: rp.monthKeys,
          comparisonLabel: rp.comparisonLabel,
          comparisonStartDate: dates.compStart
            ? new Date(`${dates.compStart}T00:00:00.000Z`)
            : null,
          comparisonEndDate: dates.compEnd
            ? new Date(`${dates.compEnd}T00:00:00.000Z`)
            : null,
        },
      });
    }
  }

  // 3. Seed Organization Memberships (Strict Tenant Boundaries!)
  // EcoForge & Kaveri share Kritika + Admin/Analyst/Viewer on EcoForge; Vindhya is strictly isolated to H. Patel.
  const memberships = [
    {
      userId: "user-kritika-owner",
      organizationId: "org-ecoforge-pune",
      role: "OWNER" as const,
    },
    {
      userId: "user-kritika-owner",
      organizationId: "org-kaveri-castings",
      role: "ADMIN" as const,
    },
    {
      userId: "user-admin-ecoforge",
      organizationId: "org-ecoforge-pune",
      role: "ADMIN" as const,
    },
    {
      userId: "user-analyst-ecoforge",
      organizationId: "org-ecoforge-pune",
      role: "ANALYST" as const,
    },
    {
      userId: "user-viewer-ecoforge",
      organizationId: "org-ecoforge-pune",
      role: "VIEWER" as const,
    },
    {
      userId: "user-vindhya-owner",
      organizationId: "org-vindhya-textiles",
      role: "OWNER" as const,
    },
  ];

  for (const m of memberships) {
    await prisma.organizationMembership.upsert({
      where: {
        userId_organizationId: {
          userId: m.userId,
          organizationId: m.organizationId,
        },
      },
      update: { role: m.role },
      create: m,
    });
  }

  // 4. Seed Global Illustrative Emission Factors + Org-Defined Example Factor
  const emissionFactors = [
    {
      id: "ef-demo-elec-kwh",
      organizationId: null,
      code: "DEMO_ELEC_KWH",
      name: "Illustrative Grid Electricity Multiplier",
      category: "ELECTRICITY" as const,
      scope: "SCOPE_2" as const,
      unit: "KWH" as const,
      factorValue: 0.72,
      factorUnit: "kgCO2e / kWh",
      tier: "ILLUSTRATIVE" as const,
      source: "EcoTracker Illustrative Grid Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Regional Grid (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-diesel-litre",
      organizationId: null,
      code: "DEMO_DIESEL_LITRE",
      name: "Illustrative Stationary & Fleet Diesel Multiplier",
      category: "DIESEL" as const,
      scope: "SCOPE_1" as const,
      unit: "LITRES" as const,
      factorValue: 2.68,
      factorUnit: "kgCO2e / Litre",
      tier: "ILLUSTRATIVE" as const,
      source: "EcoTracker Illustrative Diesel Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Stationary & Yard Fleet (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-gas-scm",
      organizationId: null,
      code: "DEMO_GAS_SCM",
      name: "Illustrative Natural Gas (PNG) Multiplier",
      category: "NATURAL_GAS_AND_FUELS" as const,
      scope: "SCOPE_1" as const,
      unit: "SCM" as const,
      factorValue: 2.02,
      factorUnit: "kgCO2e / SCM",
      tier: "ILLUSTRATIVE" as const,
      source:
        "EcoTracker Illustrative Thermal Fuel Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Industrial PNG (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-gas-kg",
      organizationId: null,
      code: "DEMO_GAS_KG",
      name: "Illustrative LPG / Thermal Fuel (kg) Multiplier",
      category: "NATURAL_GAS_AND_FUELS" as const,
      scope: "SCOPE_1" as const,
      unit: "KG" as const,
      factorValue: 2.75,
      factorUnit: "kgCO2e / kg",
      tier: "ILLUSTRATIVE" as const,
      source:
        "EcoTracker Illustrative Thermal Fuel Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Industrial Thermal Fuel (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-travel-km",
      organizationId: null,
      code: "DEMO_TRAVEL_KM",
      name: "Illustrative Blended Business Travel Multiplier",
      category: "BUSINESS_TRAVEL" as const,
      scope: "SCOPE_3" as const,
      unit: "KM" as const,
      factorValue: 0.16,
      factorUnit: "kgCO2e / km",
      tier: "ILLUSTRATIVE" as const,
      source: "EcoTracker Illustrative Travel Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Domestic Air/Rail/Road (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-freight-km",
      organizationId: null,
      code: "DEMO_FREIGHT_KM",
      name: "Illustrative Road Freight (km) Multiplier",
      category: "FREIGHT_AND_LOGISTICS" as const,
      scope: "SCOPE_3" as const,
      unit: "KM" as const,
      factorValue: 0.85,
      factorUnit: "kgCO2e / km",
      tier: "ILLUSTRATIVE" as const,
      source:
        "EcoTracker Illustrative Road Freight Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Heavy Road Freight (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-freight-tonnes",
      organizationId: null,
      code: "DEMO_FREIGHT_TONNES",
      name: "Illustrative Road Freight (tonnes) Multiplier",
      category: "FREIGHT_AND_LOGISTICS" as const,
      scope: "SCOPE_3" as const,
      unit: "TONNES" as const,
      factorValue: 145,
      factorUnit: "kgCO2e / tonne",
      tier: "ILLUSTRATIVE" as const,
      source:
        "EcoTracker Illustrative Road Freight Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Heavy Road Freight (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-waste-tonnes",
      organizationId: null,
      code: "DEMO_WASTE_TONNES",
      name: "Illustrative Industrial Waste Multiplier",
      category: "WASTE_GENERATION" as const,
      scope: "SCOPE_3" as const,
      unit: "TONNES" as const,
      factorValue: 420,
      factorUnit: "kgCO2e / tonne",
      tier: "ILLUSTRATIVE" as const,
      source: "EcoTracker Illustrative Waste Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Industrial Waste Disposal (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
    {
      id: "ef-demo-materials-tonnes",
      organizationId: null,
      code: "DEMO_MATERIALS_TONNES",
      name: "Illustrative Purchased Materials Multiplier",
      category: "PURCHASED_MATERIALS" as const,
      scope: "SCOPE_3" as const,
      unit: "TONNES" as const,
      factorValue: 1450,
      factorUnit: "kgCO2e / tonne",
      tier: "ILLUSTRATIVE" as const,
      source:
        "EcoTracker Illustrative Materials Demo Reference (Non-Certified)",
      version: "1.0-demo",
      yearLabel: "FY 2025–27 (Demo)",
      geographicScope: "India — Upstream Supply Chain (Illustrative Demo)",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
  ];

  for (const ef of emissionFactors) {
    await prisma.emissionFactor.upsert({
      where: { id: ef.id },
      update: {
        factorValue: ef.factorValue,
        source: ef.source,
        isActive: true,
      },
      create: ef,
    });
  }

  // 5. Seed Activity Records with CalculationContext snapshots
  const factorByCatUnit = new Map<string, string>();
  for (const ef of emissionFactors) {
    factorByCatUnit.set(`${ef.category}:${ef.unit}`, ef.id);
  }

  for (const act of INITIAL_DEMO_ACTIVITIES) {
    const prismaCat = CATEGORY_TO_PRISMA[act.category];
    const prismaUnit = UNIT_TO_PRISMA[act.unit];
    const factorId = factorByCatUnit.get(`${prismaCat}:${prismaUnit}`) ?? null;
    const calc = calculateActivityEmissions({
      category: act.category,
      unit: act.unit,
      quantity: act.quantity,
      factorValue: act.emissionFactorValue,
      factorUnit: act.factorUnit,
      factorId,
      factorCode: null,
      factorVersion: act.factorVersion ?? "1.0-demo",
      factorTier: act.factorTier,
      factorSource: act.factorSource,
      sourceUnit: act.unit,
    });

    await prisma.activityRecord.upsert({
      where: { id: act.id },
      update: {},
      create: {
        id: act.id,
        organizationId: act.organizationId,
        emissionFactorId: factorId,
        name: act.name,
        facility: act.facility,
        category: prismaCat,
        scope: SCOPE_TO_PRISMA[act.scope],
        quantity: act.quantity,
        unit: prismaUnit,
        co2eKg: calc.co2eKg,
        activityDate: new Date(`${act.date}T00:00:00.000Z`),
        monthKey: act.monthKey,
        notes: act.notes ?? null,
        sourceLabel: act.sourceLabel,
        factorTier: TIER_TO_PRISMA[act.factorTier],
        emissionFactorValue: act.emissionFactorValue,
        factorUnit: act.factorUnit,
        factorSource: act.factorSource,
        factorVersion: act.factorVersion ?? "1.0-demo",
        factorYear: act.factorYear,
        factorEffectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
        geographicApplicability: act.geographicApplicability,
        calculationContext: calc.calculationContext as object,
        verificationStatus: "UNVERIFIED",
        createdById:
          act.organizationId === "org-vindhya-textiles"
            ? "user-vindhya-owner"
            : "user-kritika-owner",
        updatedById:
          act.organizationId === "org-vindhya-textiles"
            ? "user-vindhya-owner"
            : "user-kritika-owner",
      },
    });
  }

  // 6. Seed Reduction Initiatives
  for (const init of INITIAL_REDUCTION_INITIATIVES) {
    await prisma.reductionInitiative.upsert({
      where: { id: init.id },
      update: {},
      create: {
        id: init.id,
        organizationId: init.organizationId,
        title: init.title,
        category: CATEGORY_TO_PRISMA[init.category],
        targetScope: SCOPE_TO_PRISMA[init.targetScope],
        status: INITIATIVE_STATUS_TO_PRISMA[init.status],
        adoptionPct: init.adoptionPct,
        maxAnnualAbatementTco2e: init.maxAnnualAbatementTco2e,
        ownerName: init.owner,
        timeline: init.timeline,
        description: init.description,
      },
    });
  }

  // 7. Seed Notifications for EcoForge Pune
  for (const n of INITIAL_NOTIFICATIONS) {
    await prisma.notification.upsert({
      where: { id: n.id },
      update: {},
      create: {
        id: n.id,
        organizationId: "org-ecoforge-pune",
        title: n.title,
        description: n.description,
        severity: n.severity,
        href: n.href,
        read: n.read,
      },
    });
  }

  // 8. Seed initial AuditLog baseline entry per org if none exists
  for (const org of DEMO_ORGANIZATIONS) {
    const existingCount = await prisma.auditLog.count({
      where: { organizationId: org.id },
    });
    if (existingCount === 0) {
      await prisma.auditLog.create({
        data: {
          organizationId: org.id,
          actorId:
            org.id === "org-vindhya-textiles"
              ? "user-vindhya-owner"
              : "user-kritika-owner",
          actorEmail:
            org.id === "org-vindhya-textiles"
              ? "owner@vindhya-demo.in"
              : "kritika@ecoforge-demo.in",
          actorName:
            org.id === "org-vindhya-textiles"
              ? "H. Patel (Vindhya Owner)"
              : "Kritika",
          action: "CREATE",
          entityType: "OrganizationSeed",
          entityId: org.id,
          afterState: {
            seeded: true,
            organizationName: org.name,
            isDemo: true,
          },
          metadata: { source: "prisma/seed.ts" },
        },
      });
    }
  }

  console.log("EcoTracker database seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
