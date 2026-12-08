import type {
  ActivityCategory as PrismaCategory,
  ActivityUnit as PrismaUnit,
  EmissionScope as PrismaScope,
  FactorTier as PrismaFactorTier,
  InitiativeStatus as PrismaInitiativeStatus,
  VerificationStatus as PrismaVerificationStatus,
} from "@prisma/client";
import type {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  CalculationContext,
  EmissionFactorRecord,
  EmissionScope,
  FactorTier,
  InitiativeStatus,
  Organization,
  ReductionInitiative,
  VerificationStatus,
} from "@/types/ecotracker";

export const SCOPE_TO_PRISMA: Record<EmissionScope, PrismaScope> = {
  "Scope 1": "SCOPE_1",
  "Scope 2": "SCOPE_2",
  "Scope 3": "SCOPE_3",
};

export const PRISMA_TO_SCOPE: Record<PrismaScope, EmissionScope> = {
  SCOPE_1: "Scope 1",
  SCOPE_2: "Scope 2",
  SCOPE_3: "Scope 3",
};

export const CATEGORY_TO_PRISMA: Record<ActivityCategory, PrismaCategory> = {
  Electricity: "ELECTRICITY",
  Diesel: "DIESEL",
  "Natural Gas & Fuels": "NATURAL_GAS_AND_FUELS",
  "Business Travel": "BUSINESS_TRAVEL",
  "Freight & Logistics": "FREIGHT_AND_LOGISTICS",
  "Waste Generation": "WASTE_GENERATION",
  "Purchased Materials": "PURCHASED_MATERIALS",
};

export const PRISMA_TO_CATEGORY: Record<PrismaCategory, ActivityCategory> = {
  ELECTRICITY: "Electricity",
  DIESEL: "Diesel",
  NATURAL_GAS_AND_FUELS: "Natural Gas & Fuels",
  BUSINESS_TRAVEL: "Business Travel",
  FREIGHT_AND_LOGISTICS: "Freight & Logistics",
  WASTE_GENERATION: "Waste Generation",
  PURCHASED_MATERIALS: "Purchased Materials",
};

export const UNIT_TO_PRISMA: Record<ActivityUnit, PrismaUnit> = {
  kWh: "KWH",
  Litres: "LITRES",
  km: "KM",
  kg: "KG",
  tonnes: "TONNES",
  SCM: "SCM",
};

export const PRISMA_TO_UNIT: Record<PrismaUnit, ActivityUnit> = {
  KWH: "kWh",
  LITRES: "Litres",
  KM: "km",
  KG: "kg",
  TONNES: "tonnes",
  SCM: "SCM",
};

export const TIER_TO_PRISMA: Record<FactorTier, PrismaFactorTier> = {
  officially_sourced: "OFFICIALLY_SOURCED",
  org_defined: "ORG_DEFINED",
  illustrative: "ILLUSTRATIVE",
  custom: "CUSTOM",
};

export const PRISMA_TO_TIER: Record<PrismaFactorTier, FactorTier> = {
  OFFICIALLY_SOURCED: "officially_sourced",
  ORG_DEFINED: "org_defined",
  ILLUSTRATIVE: "illustrative",
  CUSTOM: "custom",
};

export const VERIFICATION_TO_PRISMA: Record<
  VerificationStatus,
  PrismaVerificationStatus
> = {
  Unverified: "UNVERIFIED",
  "Under review": "UNDER_REVIEW",
  Verified: "VERIFIED",
  Rejected: "REJECTED",
};

export const PRISMA_TO_VERIFICATION: Record<
  PrismaVerificationStatus,
  VerificationStatus
> = {
  UNVERIFIED: "Unverified",
  UNDER_REVIEW: "Under review",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
};

export const INITIATIVE_STATUS_TO_PRISMA: Record<
  InitiativeStatus,
  PrismaInitiativeStatus
> = {
  Planned: "PLANNED",
  Active: "ACTIVE",
  Completed: "COMPLETED",
};

export const PRISMA_TO_INITIATIVE_STATUS: Record<
  PrismaInitiativeStatus,
  InitiativeStatus
> = {
  PLANNED: "Planned",
  ACTIVE: "Active",
  COMPLETED: "Completed",
};

export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export interface PrismaActivityWithRelations {
  id: string;
  organizationId: string;
  emissionFactorId: string | null;
  name: string;
  facility: string;
  category: PrismaCategory;
  scope: PrismaScope;
  quantity: number;
  unit: PrismaUnit;
  co2eKg: number;
  activityDate: Date;
  monthKey: string;
  notes: string | null;
  sourceLabel: string;
  factorTier: PrismaFactorTier;
  emissionFactorValue: number;
  factorUnit: string;
  factorSource: string;
  factorVersion: string;
  factorYear: string;
  factorEffectiveFrom: Date | null;
  factorEffectiveTo: Date | null;
  geographicApplicability: string;
  calculationContext: unknown;
  verificationStatus: PrismaVerificationStatus;
  verifiedAt: Date | null;
  verificationNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: { name: string } | null;
  updatedBy?: { name: string } | null;
  verifiedBy?: { name: string } | null;
}

export function mapActivityToDto(
  row: PrismaActivityWithRelations
): ActivityRecord {
  const tier = PRISMA_TO_TIER[row.factorTier];
  const verificationStatus = PRISMA_TO_VERIFICATION[row.verificationStatus];

  let lastAction: ActivityRecord["audit"]["lastAction"] = "Created";
  if (verificationStatus === "Verified") lastAction = "Verified";
  else if (verificationStatus === "Rejected") lastAction = "Rejected";
  else if (row.updatedAt.getTime() - row.createdAt.getTime() > 1000) {
    lastAction = "Updated";
  }

  return {
    id: row.id,
    organizationId: row.organizationId,
    emissionFactorId: row.emissionFactorId,
    name: row.name,
    facility: row.facility,
    category: PRISMA_TO_CATEGORY[row.category],
    scope: PRISMA_TO_SCOPE[row.scope],
    quantity: row.quantity,
    unit: PRISMA_TO_UNIT[row.unit],
    co2eKg: row.co2eKg,
    date: formatIsoDate(row.activityDate),
    monthKey: row.monthKey,
    notes: row.notes ?? undefined,
    isCustomMultiplier: tier !== "illustrative",
    sourceLabel: row.sourceLabel,
    factorTier: tier,
    emissionFactorValue: row.emissionFactorValue,
    factorUnit: row.factorUnit,
    factorSource: row.factorSource,
    factorVersion: row.factorVersion,
    factorYear: row.factorYear,
    factorEffectiveFrom: row.factorEffectiveFrom
      ? formatIsoDate(row.factorEffectiveFrom)
      : null,
    factorEffectiveTo: row.factorEffectiveTo
      ? formatIsoDate(row.factorEffectiveTo)
      : null,
    geographicApplicability: row.geographicApplicability,
    calculationContext: (row.calculationContext ?? undefined) as
      | CalculationContext
      | undefined,
    verificationStatus,
    verifiedBy: row.verifiedBy?.name ?? null,
    verifiedAt: row.verifiedAt ? row.verifiedAt.toISOString() : null,
    verificationNotes: row.verificationNotes ?? null,
    audit: {
      createdAt: formatIsoDate(row.createdAt),
      updatedAt: formatIsoDate(row.updatedAt),
      lastAction,
      responsibleUser:
        row.updatedBy?.name ?? row.createdBy?.name ?? "System Seed",
    },
  };
}

export function mapEmissionFactorToDto(row: {
  id: string;
  organizationId: string | null;
  code: string;
  name: string;
  category: PrismaCategory;
  scope: PrismaScope;
  unit: PrismaUnit;
  factorValue: number;
  factorUnit: string;
  tier: PrismaFactorTier;
  source: string;
  version: string;
  yearLabel: string;
  geographicScope: string;
  effectiveFrom: Date;
  effectiveTo: Date | null;
  isActive: boolean;
}): EmissionFactorRecord {
  return {
    id: row.id,
    organizationId: row.organizationId,
    code: row.code,
    name: row.name,
    category: PRISMA_TO_CATEGORY[row.category],
    scope: PRISMA_TO_SCOPE[row.scope],
    unit: PRISMA_TO_UNIT[row.unit],
    factorValue: row.factorValue,
    factorUnit: row.factorUnit,
    tier: PRISMA_TO_TIER[row.tier],
    source: row.source,
    version: row.version,
    yearLabel: row.yearLabel,
    geographicScope: row.geographicScope,
    effectiveFrom: formatIsoDate(row.effectiveFrom),
    effectiveTo: row.effectiveTo ? formatIsoDate(row.effectiveTo) : null,
    isActive: row.isActive,
  };
}

export function mapInitiativeToDto(row: {
  id: string;
  organizationId: string;
  title: string;
  category: PrismaCategory;
  targetScope: PrismaScope;
  status: PrismaInitiativeStatus;
  adoptionPct: number;
  maxAnnualAbatementTco2e: number;
  ownerName: string;
  timeline: string;
  description: string;
}): ReductionInitiative {
  return {
    id: row.id,
    organizationId: row.organizationId,
    title: row.title,
    category: PRISMA_TO_CATEGORY[row.category],
    targetScope: PRISMA_TO_SCOPE[row.targetScope],
    status: PRISMA_TO_INITIATIVE_STATUS[row.status],
    adoptionPct: row.adoptionPct,
    maxAnnualAbatementTco2e: row.maxAnnualAbatementTco2e,
    owner: row.ownerName,
    timeline: row.timeline,
    description: row.description,
  };
}

export function mapOrganizationToDto(
  row: {
    id: string;
    slug: string;
    name: string;
    plantLocation: string;
    state: string;
    sector: string;
    annualRevenueCr: number;
    productionTonnesPerMonth: number;
    employees: number;
    gridRegion: string;
    baselineAnnualTco2e: number;
    isDemo: boolean;
  },
  userRole?: Organization["userRole"]
): Organization {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    plantLocation: row.plantLocation,
    state: row.state,
    sector: row.sector,
    annualRevenueCr: row.annualRevenueCr,
    productionTonnesPerMonth: row.productionTonnesPerMonth,
    employees: row.employees,
    gridRegion: row.gridRegion,
    baselineAnnualTco2e: row.baselineAnnualTco2e,
    isDemo: row.isDemo,
    userRole,
  };
}
