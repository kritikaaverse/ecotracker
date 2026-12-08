import {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  EmissionScope,
  NotificationItem,
  Organization,
  ReductionInitiative,
  ReportingPeriod,
  ScenarioParameters,
  WorkspaceSettings,
} from "@/types/ecotracker";

export const DEMO_DATA_DISCLAIMER =
  "Illustrative Demo Dataset — EcoForge Manufacturing Demo Pvt. Ltd. and all associated figures use synthetic reference multipliers for demonstration and are not certified regulatory emission factors.";

export const REPORTING_PERIODS: ReportingPeriod[] = [
  {
    id: "FY26_27_YTD",
    label: "FY 2026–27 (Apr – Dec YTD)",
    shortLabel: "FY26–27 YTD",
    dateRangeLabel: "01 Apr 2026 – 31 Mar 2027 (YTD)",
    monthsCount: 9,
    monthKeys: ["Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    comparisonLabel: "vs. prior year Apr–Dec",
  },
  {
    id: "Q3_FY26_27",
    label: "Q3 FY 2026–27 (Oct – Dec)",
    shortLabel: "Q3 FY26–27",
    dateRangeLabel: "01 Oct 2026 – 31 Dec 2026",
    monthsCount: 3,
    monthKeys: ["Oct", "Nov", "Dec"],
    comparisonLabel: "vs. Q2 FY26–27",
  },
  {
    id: "Q2_FY26_27",
    label: "Q2 FY 2026–27 (Jul – Sep)",
    shortLabel: "Q2 FY26–27",
    dateRangeLabel: "01 Jul 2026 – 30 Sep 2026",
    monthsCount: 3,
    monthKeys: ["Jul", "Aug", "Sep"],
    comparisonLabel: "vs. Q1 FY26–27",
  },
  {
    id: "FY25_26",
    label: "FY 2025–26 (Full Baseline Year)",
    shortLabel: "FY 2025–26",
    dateRangeLabel: "01 Apr 2025 – 31 Mar 2026",
    monthsCount: 12,
    monthKeys: [
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
      "Jan",
      "Feb",
      "Mar",
    ],
    comparisonLabel: "Baseline Audit Reference",
  },
];

export const DEMO_ORGANIZATIONS: Organization[] = [
  {
    id: "org-ecoforge-pune",
    name: "EcoForge Manufacturing Demo Pvt. Ltd.",
    plantLocation: "Pune, Maharashtra, India",
    state: "Maharashtra",
    sector: "Automotive Forging & Precision Machining (Demo)",
    annualRevenueCr: 142,
    productionTonnesPerMonth: 620,
    employees: 310,
    gridRegion: "Western Grid (Maharashtra — Demo)",
    baselineAnnualTco2e: 4120,
  },
  {
    id: "org-kaveri-castings",
    name: "Kaveri Precision Castings (Demo)",
    plantLocation: "Coimbatore, Tamil Nadu, India",
    state: "Tamil Nadu",
    sector: "Foundry & CNC Components (Demo)",
    annualRevenueCr: 88,
    productionTonnesPerMonth: 410,
    employees: 205,
    gridRegion: "Southern Grid (Tamil Nadu — Demo)",
    baselineAnnualTco2e: 2940,
  },
  {
    id: "org-vindhya-textiles",
    name: "Vindhya Technical Textiles (Demo)",
    plantLocation: "Surat, Gujarat, India",
    state: "Gujarat",
    sector: "Industrial Weaving & Dyeing (Demo)",
    annualRevenueCr: 196,
    productionTonnesPerMonth: 790,
    employees: 460,
    gridRegion: "Western Grid (Gujarat — Demo)",
    baselineAnnualTco2e: 5280,
  },
];

export interface CategoryConfig {
  category: ActivityCategory;
  defaultScope: EmissionScope;
  allowedUnits: ActivityUnit[];
  defaultUnit: ActivityUnit;
  /** Illustrative demo reference multiplier (kgCO2e per unit) — NOT a certified regulatory factor */
  illustrativeDemoKgPerUnit: Record<ActivityUnit, number>;
  demoNote: string;
  geographicDefault: string;
}

export const CATEGORY_CONFIGS: CategoryConfig[] = [
  {
    category: "Electricity",
    defaultScope: "Scope 2",
    allowedUnits: ["kWh"],
    defaultUnit: "kWh",
    illustrativeDemoKgPerUnit: {
      kWh: 0.72,
      Litres: 0,
      km: 0,
      kg: 0,
      tonnes: 0,
      SCM: 0,
    },
    demoNote:
      "Illustrative grid-power demo multiplier (0.72 kgCO2e/kWh, non-certified)",
    geographicDefault: "India — Regional Grid (Illustrative Demo)",
  },
  {
    category: "Diesel",
    defaultScope: "Scope 1",
    allowedUnits: ["Litres"],
    defaultUnit: "Litres",
    illustrativeDemoKgPerUnit: {
      kWh: 0,
      Litres: 2.68,
      km: 0,
      kg: 0,
      tonnes: 0,
      SCM: 0,
    },
    demoNote:
      "Illustrative stationary/fleet diesel demo multiplier (2.68 kgCO2e/Litre, non-certified)",
    geographicDefault: "India — Stationary & Yard Fleet (Illustrative Demo)",
  },
  {
    category: "Natural Gas & Fuels",
    defaultScope: "Scope 1",
    allowedUnits: ["SCM", "kg"],
    defaultUnit: "SCM",
    illustrativeDemoKgPerUnit: {
      kWh: 0,
      Litres: 0,
      km: 0,
      kg: 2.75,
      tonnes: 0,
      SCM: 2.02,
    },
    demoNote: "Illustrative thermal fuel demo multiplier (non-certified)",
    geographicDefault: "India — Industrial PNG (Illustrative Demo)",
  },
  {
    category: "Business Travel",
    defaultScope: "Scope 3",
    allowedUnits: ["km"],
    defaultUnit: "km",
    illustrativeDemoKgPerUnit: {
      kWh: 0,
      Litres: 0,
      km: 0.16,
      kg: 0,
      tonnes: 0,
      SCM: 0,
    },
    demoNote:
      "Illustrative blended travel demo multiplier (0.16 kgCO2e/km, non-certified)",
    geographicDefault: "India — Domestic Air/Rail/Road (Illustrative Demo)",
  },
  {
    category: "Freight & Logistics",
    defaultScope: "Scope 3",
    allowedUnits: ["km", "tonnes"],
    defaultUnit: "km",
    illustrativeDemoKgPerUnit: {
      kWh: 0,
      Litres: 0,
      km: 0.85,
      kg: 0,
      tonnes: 145,
      SCM: 0,
    },
    demoNote: "Illustrative road freight demo multiplier (non-certified)",
    geographicDefault: "India — Heavy Road Freight (Illustrative Demo)",
  },
  {
    category: "Waste Generation",
    defaultScope: "Scope 3",
    allowedUnits: ["kg", "tonnes"],
    defaultUnit: "tonnes",
    illustrativeDemoKgPerUnit: {
      kWh: 0,
      Litres: 0,
      km: 0,
      kg: 0.42,
      tonnes: 420,
      SCM: 0,
    },
    demoNote:
      "Illustrative industrial landfill/ETP sludge demo multiplier (non-certified)",
    geographicDefault: "India — Industrial Waste Disposal (Illustrative Demo)",
  },
  {
    category: "Purchased Materials",
    defaultScope: "Scope 3",
    allowedUnits: ["tonnes", "kg"],
    defaultUnit: "tonnes",
    illustrativeDemoKgPerUnit: {
      kWh: 0,
      Litres: 0,
      km: 0,
      kg: 1.45,
      tonnes: 1450,
      SCM: 0,
    },
    demoNote: "Illustrative raw alloy/feedstock demo multiplier (non-certified)",
    geographicDefault: "India — Upstream Supply Chain (Illustrative Demo)",
  },
];

export const SCOPE_CATEGORIES: Record<EmissionScope, ActivityCategory[]> = {
  "Scope 1": ["Diesel", "Natural Gas & Fuels"],
  "Scope 2": ["Electricity"],
  "Scope 3": [
    "Business Travel",
    "Freight & Logistics",
    "Waste Generation",
    "Purchased Materials",
  ],
};

interface MonthlyBlueprint {
  monthKey: string;
  datePrefix: string; // YYYY-MM
  elecKwh: number;
  dieselL: number;
  gasScm: number;
  travelKm: number;
  freightKm: number;
  wasteTonnes: number;
  materialTonnes: number;
}

const ORG_SCALE: Record<string, number> = {
  "org-ecoforge-pune": 1.0,
  "org-kaveri-castings": 0.72,
  "org-vindhya-textiles": 1.28,
};

const FY26_27_BLUEPRINT: MonthlyBlueprint[] = [
  { monthKey: "Apr", datePrefix: "2026-04", elecKwh: 198000, dieselL: 16400, gasScm: 11200, travelKm: 18400, freightKm: 28000, wasteTonnes: 34, materialTonnes: 38 },
  { monthKey: "May", datePrefix: "2026-05", elecKwh: 214000, dieselL: 19800, gasScm: 11600, travelKm: 21000, freightKm: 29400, wasteTonnes: 37, materialTonnes: 40 },
  { monthKey: "Jun", datePrefix: "2026-06", elecKwh: 206000, dieselL: 24800, gasScm: 11000, travelKm: 19600, freightKm: 27600, wasteTonnes: 36, materialTonnes: 37 },
  { monthKey: "Jul", datePrefix: "2026-07", elecKwh: 192000, dieselL: 17500, gasScm: 10800, travelKm: 16900, freightKm: 26500, wasteTonnes: 33, materialTonnes: 36 },
  { monthKey: "Aug", datePrefix: "2026-08", elecKwh: 196000, dieselL: 15800, gasScm: 10500, travelKm: 22400, freightKm: 27900, wasteTonnes: 32, materialTonnes: 35 },
  { monthKey: "Sep", datePrefix: "2026-09", elecKwh: 204000, dieselL: 14900, gasScm: 10900, travelKm: 24800, freightKm: 30200, wasteTonnes: 35, materialTonnes: 38 },
  { monthKey: "Oct", datePrefix: "2026-10", elecKwh: 218000, dieselL: 18600, gasScm: 11400, travelKm: 27600, freightKm: 33800, wasteTonnes: 38, materialTonnes: 42 },
  { monthKey: "Nov", datePrefix: "2026-11", elecKwh: 209000, dieselL: 16900, gasScm: 11100, travelKm: 25200, freightKm: 31900, wasteTonnes: 34, materialTonnes: 39 },
  { monthKey: "Dec", datePrefix: "2026-12", elecKwh: 168000, dieselL: 13200, gasScm: 8600, travelKm: 18500, freightKm: 24600, wasteTonnes: 27, materialTonnes: 31 },
];

const FY25_26_BLUEPRINT: MonthlyBlueprint[] = [
  { monthKey: "Apr", datePrefix: "2025-04", elecKwh: 212000, dieselL: 18200, gasScm: 12100, travelKm: 20500, freightKm: 29500, wasteTonnes: 39, materialTonnes: 41 },
  { monthKey: "May", datePrefix: "2025-05", elecKwh: 226000, dieselL: 21400, gasScm: 12400, travelKm: 22200, freightKm: 30800, wasteTonnes: 41, materialTonnes: 42 },
  { monthKey: "Jun", datePrefix: "2025-06", elecKwh: 219000, dieselL: 23600, gasScm: 11800, travelKm: 21100, freightKm: 28900, wasteTonnes: 40, materialTonnes: 39 },
  { monthKey: "Jul", datePrefix: "2025-07", elecKwh: 208000, dieselL: 19200, gasScm: 11500, travelKm: 18600, freightKm: 28100, wasteTonnes: 37, materialTonnes: 38 },
  { monthKey: "Aug", datePrefix: "2025-08", elecKwh: 211000, dieselL: 17900, gasScm: 11400, travelKm: 23100, freightKm: 29200, wasteTonnes: 36, materialTonnes: 37 },
  { monthKey: "Sep", datePrefix: "2025-09", elecKwh: 217000, dieselL: 16800, gasScm: 11900, travelKm: 25900, freightKm: 31400, wasteTonnes: 38, materialTonnes: 40 },
  { monthKey: "Oct", datePrefix: "2025-10", elecKwh: 231000, dieselL: 20400, gasScm: 12200, travelKm: 28800, freightKm: 35200, wasteTonnes: 42, materialTonnes: 44 },
  { monthKey: "Nov", datePrefix: "2025-11", elecKwh: 224000, dieselL: 18500, gasScm: 11800, travelKm: 26400, freightKm: 33400, wasteTonnes: 39, materialTonnes: 41 },
  { monthKey: "Dec", datePrefix: "2025-12", elecKwh: 184000, dieselL: 14900, gasScm: 9800, travelKm: 20200, freightKm: 26500, wasteTonnes: 32, materialTonnes: 34 },
  { monthKey: "Jan", datePrefix: "2026-01", elecKwh: 206000, dieselL: 16200, gasScm: 11300, travelKm: 21800, freightKm: 29800, wasteTonnes: 35, materialTonnes: 38 },
  { monthKey: "Feb", datePrefix: "2026-02", elecKwh: 198000, dieselL: 15100, gasScm: 10900, travelKm: 20400, freightKm: 28600, wasteTonnes: 33, materialTonnes: 36 },
  { monthKey: "Mar", datePrefix: "2026-03", elecKwh: 221000, dieselL: 17800, gasScm: 12000, travelKm: 24500, freightKm: 32900, wasteTonnes: 37, materialTonnes: 40 },
];

function buildOrgActivitiesForYear(
  org: Organization,
  blueprints: MonthlyBlueprint[],
  yearTag: string
): ActivityRecord[] {
  const scale = ORG_SCALE[org.id] ?? 1.0;
  const records: ActivityRecord[] = [];

  for (const row of blueprints) {
    const daySuffix = row.datePrefix === "2026-12" ? "06" : "24";
    const elecQty = Math.round(row.elecKwh * scale);
    const dieselQty = Math.round(row.dieselL * scale);
    const gasQty = Math.round(row.gasScm * scale);
    const travelQty = Math.round(row.travelKm * scale);
    const freightQty = Math.round(row.freightKm * scale);
    const wasteQty = Number((row.wasteTonnes * scale).toFixed(1));
    const matQty = Number((row.materialTonnes * scale).toFixed(1));

    const factorYear = yearTag === "fy26" ? "FY 2026–27 (Demo)" : "FY 2025–26 (Demo)";
    const baseAudit = {
      createdAt: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "06" : "28"}`,
      updatedAt: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "06" : "28"}`,
      lastAction: "Seeded Demo" as const,
      responsibleUser: "Kritika",
    };
    const demoVerification = {
      verificationStatus: "Unverified" as const,
      factorVersion: "1.0-demo",
    };

    records.push(
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-elec`,
        organizationId: org.id,
        name: `Main Plant Grid Electricity (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Electricity",
        scope: "Scope 2",
        quantity: elecQty,
        unit: "kWh",
        co2eKg: Math.round(elecQty * 0.72),
        date: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "06" : "28"}`,
        monthKey: row.monthKey,
        notes: `${org.gridRegion} utility meter log (illustrative demo)`,
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 0.72,
        factorUnit: "kgCO2e / kWh",
        factorSource: "EcoTracker Illustrative Grid Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: `${org.state}, India`,
        ...demoVerification,
        audit: baseAudit,
      },
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-diesel`,
        organizationId: org.id,
        name: `Captive DG Sets & Forklift Diesel (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Diesel",
        scope: "Scope 1",
        quantity: dieselQty,
        unit: "Litres",
        co2eKg: Math.round(dieselQty * 2.68),
        date: `${row.datePrefix}-${daySuffix}`,
        monthKey: row.monthKey,
        notes:
          row.monthKey === "Jun" && yearTag === "fy26"
            ? undefined // Intentional data-quality demo example: missing notes on Jun spike
            : "500 kVA standby DG & yard material handling",
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 2.68,
        factorUnit: "kgCO2e / Litre",
        factorSource: "EcoTracker Illustrative Diesel Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: `${org.state}, India`,
        ...demoVerification,
        audit: baseAudit,
      },
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-gas`,
        organizationId: org.id,
        name: `Heat-Treatment Furnace PNG (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Natural Gas & Fuels",
        scope: "Scope 1",
        quantity: gasQty,
        unit: "SCM",
        co2eKg: Math.round(gasQty * 2.02),
        date: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "05" : "22"}`,
        monthKey: row.monthKey,
        notes: "Piped natural gas boiler & curing line",
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 2.02,
        factorUnit: "kgCO2e / SCM",
        factorSource: "EcoTracker Illustrative Thermal Fuel Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: `${org.state}, India`,
        ...demoVerification,
        audit: baseAudit,
      },
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-travel`,
        organizationId: org.id,
        name: `OEM Sales & Vendor Audit Travel (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Business Travel",
        scope: "Scope 3",
        quantity: travelQty,
        unit: "km",
        co2eKg: Math.round(travelQty * 0.16),
        date: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "04" : "19"}`,
        monthKey: row.monthKey,
        notes: "Domestic flights, rail & cab reimbursements",
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 0.16,
        factorUnit: "kgCO2e / km",
        factorSource: "EcoTracker Illustrative Travel Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: "India — Domestic",
        ...demoVerification,
        audit: baseAudit,
      },
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-freight`,
        organizationId: org.id,
        name: `Outbound Finished Goods Fleet (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Freight & Logistics",
        scope: "Scope 3",
        quantity: freightQty,
        unit: "km",
        co2eKg: Math.round(freightQty * 0.85),
        date: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "03" : "21"}`,
        monthKey: row.monthKey,
        notes: "Heavy commercial vehicle dispatches",
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 0.85,
        factorUnit: "kgCO2e / km",
        factorSource: "EcoTracker Illustrative Road Freight Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: "India — Inter-state Corridors",
        ...demoVerification,
        audit: baseAudit,
      },
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-waste`,
        organizationId: org.id,
        name: `Process Scrap & ETP Sludge Disposal (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Waste Generation",
        scope: "Scope 3",
        quantity: wasteQty,
        unit: "tonnes",
        co2eKg: Math.round(wasteQty * 420),
        date: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "02" : "25"}`,
        monthKey: row.monthKey,
        notes: "Hazardous & non-hazardous industrial waste manifest",
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 420,
        factorUnit: "kgCO2e / tonne",
        factorSource: "EcoTracker Illustrative Waste Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: `${org.state}, India`,
        ...demoVerification,
        audit: baseAudit,
      },
      {
        id: `${org.id}-${yearTag}-${row.monthKey}-materials`,
        organizationId: org.id,
        name: `Purchased Alloy & Packaging Stock (${row.monthKey})`,
        facility: org.plantLocation,
        category: "Purchased Materials",
        scope: "Scope 3",
        quantity: matQty,
        unit: "tonnes",
        co2eKg: Math.round(matQty * 1450),
        date: `${row.datePrefix}-${row.datePrefix === "2026-12" ? "01" : "15"}`,
        monthKey: row.monthKey,
        notes: "Primary steel billets / resin & corrugated packaging",
        sourceLabel: "Illustrative Demo Multiplier",
        factorTier: "illustrative",
        emissionFactorValue: 1450,
        factorUnit: "kgCO2e / tonne",
        factorSource: "EcoTracker Illustrative Materials Demo Reference (Non-Certified)",
        factorYear,
        geographicApplicability: "India — Upstream Vendors",
        ...demoVerification,
        audit: baseAudit,
      }
    );
  }

  return records;
}

export const INITIAL_DEMO_ACTIVITIES: ActivityRecord[] = DEMO_ORGANIZATIONS.flatMap(
  (org) => [
    ...buildOrgActivitiesForYear(org, FY26_27_BLUEPRINT, "fy26"),
    ...buildOrgActivitiesForYear(org, FY25_26_BLUEPRINT, "fy25"),
  ]
).sort((a, b) => b.date.localeCompare(a.date));

export const INITIAL_REDUCTION_INITIATIVES: ReductionInitiative[] = [
  {
    id: "init-rooftop-solar",
    organizationId: "org-ecoforge-pune",
    title: "850 kWp Rooftop Solar + Open-Access PPA",
    category: "Electricity",
    targetScope: "Scope 2",
    status: "Active",
    adoptionPct: 65,
    maxAnnualAbatementTco2e: 640,
    owner: "Kritika (Sustainability Manager)",
    timeline: "Q2 FY26 – Q1 FY27",
    description:
      "Phase 1 rooftop array operational; Phase 2 group-captive solar wheeling under review.",
  },
  {
    id: "init-vfd-compressors",
    organizationId: "org-ecoforge-pune",
    title: "VFD Retrofit on Air Compressors & Induction Furnaces",
    category: "Electricity",
    targetScope: "Scope 2",
    status: "Active",
    adoptionPct: 80,
    maxAnnualAbatementTco2e: 215,
    owner: "S. Kulkarni (Plant Maintenance)",
    timeline: "Q1 FY26 – Q4 FY26",
    description:
      "Variable frequency drives and compressed-air leak audit reducing off-peak idle kWh draw.",
  },
  {
    id: "init-dg-bess",
    organizationId: "org-ecoforge-pune",
    title: "Hybrid BESS Peak Shaving to Curtail DG Diesel",
    category: "Diesel",
    targetScope: "Scope 1",
    status: "Planned",
    adoptionPct: 30,
    maxAnnualAbatementTco2e: 195,
    owner: "R. Deshmukh (Plant Utilities)",
    timeline: "Q4 FY26 – Q2 FY27",
    description:
      "400 kWh battery bank bridging short feeder trips to avoid cold-starting 500 kVA DG sets.",
  },
  {
    id: "init-ev-milkrun",
    organizationId: "org-ecoforge-pune",
    title: "Regional EV Freight Milk-Run (Pune Industrial Corridor)",
    category: "Freight & Logistics",
    targetScope: "Scope 3",
    status: "Planned",
    adoptionPct: 25,
    maxAnnualAbatementTco2e: 140,
    owner: "A. Nair (Supply Chain)",
    timeline: "Q1 FY27 – Q3 FY27",
    description:
      "Transition 35 km local OEM shuttle routes to contracted electric medium commercial vehicles.",
  },
  {
    id: "init-waste-coprocessing",
    organizationId: "org-ecoforge-pune",
    title: "Zero-Landfill Scrap Segregation & Sludge Co-Processing",
    category: "Waste Generation",
    targetScope: "Scope 3",
    status: "Completed",
    adoptionPct: 100,
    maxAnnualAbatementTco2e: 92,
    owner: "M. Joshi (EHS)",
    timeline: "Completed Oct 2026",
    description:
      "Diverting oily mill scale and ETP filter cake to authorized kiln co-processing.",
  },
  // Kaveri Precision Castings
  {
    id: "init-kaveri-wind",
    organizationId: "org-kaveri-castings",
    title: "Tamil Nadu Third-Party Wind Energy Wheeling",
    category: "Electricity",
    targetScope: "Scope 2",
    status: "Active",
    adoptionPct: 70,
    maxAnnualAbatementTco2e: 510,
    owner: "V. Subramanian (Energy Lead)",
    timeline: "Q2 FY26 – Q4 FY26",
    description:
      "Contracting wind generation for foundry induction melting shifts.",
  },
  {
    id: "init-kaveri-sand",
    organizationId: "org-kaveri-castings",
    title: "Thermal Sand Reclamation & Waste Reduction",
    category: "Waste Generation",
    targetScope: "Scope 3",
    status: "Active",
    adoptionPct: 55,
    maxAnnualAbatementTco2e: 135,
    owner: "P. Natarajan (Foundry Ops)",
    timeline: "Q3 FY26 – Q1 FY27",
    description:
      "Closed-loop green sand reclamation lowering virgin silica transport and landfilling.",
  },
  // Vindhya Technical Textiles
  {
    id: "init-vindhya-solar-steam",
    organizationId: "org-vindhya-textiles",
    title: "1.2 MW Solar Rooftop + Biomass Boiler Briquettes",
    category: "Natural Gas & Fuels",
    targetScope: "Scope 1",
    status: "Active",
    adoptionPct: 60,
    maxAnnualAbatementTco2e: 890,
    owner: "H. Patel (Boiler & Utilities)",
    timeline: "Q1 FY26 – Q1 FY27",
    description:
      "Replacing fossil thermal oil heating with agro-residue briquette steam boilers.",
  },
  {
    id: "init-vindhya-zld",
    organizationId: "org-vindhya-textiles",
    title: "Dyeing Heat-Recovery & ZLD Pump Optimization",
    category: "Electricity",
    targetScope: "Scope 2",
    status: "Planned",
    adoptionPct: 40,
    maxAnnualAbatementTco2e: 420,
    owner: "D. Mehta (Process Engg)",
    timeline: "Q4 FY26 – Q2 FY27",
    description:
      "Plate heat exchangers recovering 65°C effluent heat before ETP treatment.",
  },
];

export const DEFAULT_SCENARIO_PARAMETERS: ScenarioParameters = {
  electricityReductionPct: 15,
  dieselReductionPct: 20,
  travelReductionPct: 25,
  wasteReductionPct: 30,
  renewableElectricityPct: 40,
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "October Scope 2 peak detected at EcoForge Pune",
    description:
      "Grid electricity intake increased 6.9% MoM in Oct due to festival-shift furnace runs.",
    timestamp: "2 hours ago",
    severity: "warning",
    read: false,
    href: "/insights",
  },
  {
    id: "notif-2",
    title: "Data quality check: June DG diesel notes missing",
    description:
      "June Captive DG Sets record has missing operational notes and +41% volume variance.",
    timestamp: "Yesterday",
    severity: "warning",
    read: false,
    href: "/activities",
  },
  {
    id: "notif-3",
    title: "Executive summary ready for review, Kritika",
    description:
      "FY26–27 YTD illustrative Scope 1–3 report pack can be previewed, printed, or exported.",
    timestamp: "3 days ago",
    severity: "info",
    read: true,
    href: "/reports",
  },
];

export const DEFAULT_WORKSPACE_SETTINGS: WorkspaceSettings = {
  alertThresholdPct: 8,
  intensityTargetPerTonne: 0.48,
  defaultUnitSystem: "metric-tonnes",
  notifyWeeklyDigest: true,
  notifySpikeAlerts: true,
  auditorName: "Kritika",
  auditorRole: "Sustainability Manager",
  auditorEmail: "kritika@ecoforge-demo.in",
};
