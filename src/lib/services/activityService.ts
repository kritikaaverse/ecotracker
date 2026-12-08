import "server-only";
import type { Prisma } from "@prisma/client";
import { writeAuditLog } from "@/lib/audit/logger";
import {
  ApiConflictError,
  ApiNotFoundError,
  ApiValidationError,
} from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import {
  calculateActivityEmissions,
  filterActivitiesForPeriod,
  filterComparisonActivities,
  getDefaultScopeForCategory,
  getMonthKeyFromDate,
  getPeriodDateBoundaries,
  isValidUnitForCategory,
  selectEmissionFactor,
} from "@/lib/domain/emissions";
import {
  CATEGORY_TO_PRISMA,
  SCOPE_TO_PRISMA,
  TIER_TO_PRISMA,
  UNIT_TO_PRISMA,
  VERIFICATION_TO_PRISMA,
  mapActivityToDto,
  mapEmissionFactorToDto,
} from "@/lib/domain/mappers";
import type {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  FactorTier,
  ReportingPeriodId,
  VerificationStatus,
} from "@/types/ecotracker";

export interface ActorIdentity {
  userId: string;
  email: string;
  name: string;
}

export interface ListActivitiesFilter {
  organizationId: string;
  periodId: ReportingPeriodId;
  scope?: "All" | "Scope 1" | "Scope 2" | "Scope 3";
  category?: "All" | ActivityCategory;
  verificationStatus?: "All" | VerificationStatus;
  q?: string;
  sortBy?: "date-desc" | "date-asc" | "co2e-desc" | "qty-desc";
  page?: number;
  pageSize?: number;
}

const ACTIVITY_USER_SELECT = {
  createdBy: { select: { name: true } },
  updatedBy: { select: { name: true } },
  verifiedBy: { select: { name: true } },
} as const;

export async function listOrganizationActivities(
  filter: ListActivitiesFilter
): Promise<{
  items: ActivityRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const where: Prisma.ActivityRecordWhereInput = {
    organizationId: filter.organizationId,
  };

  if (filter.scope && filter.scope !== "All") {
    where.scope = SCOPE_TO_PRISMA[filter.scope];
  }
  if (filter.category && filter.category !== "All") {
    where.category = CATEGORY_TO_PRISMA[filter.category];
  }
  if (filter.verificationStatus && filter.verificationStatus !== "All") {
    where.verificationStatus =
      VERIFICATION_TO_PRISMA[filter.verificationStatus];
  }
  if (filter.q && filter.q.trim()) {
    const q = filter.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { facility: { contains: q, mode: "insensitive" } },
      { notes: { contains: q, mode: "insensitive" } },
      { factorSource: { contains: q, mode: "insensitive" } },
    ];
  }

  // Apply strict reporting period boundary filter in SQL via shared boundaries
  const bounds = getPeriodDateBoundaries(filter.periodId);
  where.activityDate = {
    gte: new Date(`${bounds.start}T00:00:00.000Z`),
    lte: new Date(`${bounds.end}T00:00:00.000Z`),
  };

  const orderBy: Prisma.ActivityRecordOrderByWithRelationInput =
    filter.sortBy === "date-asc"
      ? { activityDate: "asc" }
      : filter.sortBy === "co2e-desc"
        ? { co2eKg: "desc" }
        : filter.sortBy === "qty-desc"
          ? { quantity: "desc" }
          : { activityDate: "desc" };

  const page = Math.max(1, filter.page ?? 1);
  const pageSize = Math.min(250, Math.max(1, filter.pageSize ?? 100));

  const [total, rows] = await Promise.all([
    prisma.activityRecord.count({ where }),
    prisma.activityRecord.findMany({
      where,
      orderBy: [orderBy, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: ACTIVITY_USER_SELECT,
    }),
  ]);

  return {
    items: rows.map(mapActivityToDto),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listAllPeriodActivitiesForAnalytics(
  organizationId: string,
  periodId: ReportingPeriodId
): Promise<{
  current: ActivityRecord[];
  previous: ActivityRecord[];
}> {
  const bounds = getPeriodDateBoundaries(periodId);
  const dateRanges: Prisma.ActivityRecordWhereInput[] = [
    {
      activityDate: {
        gte: new Date(`${bounds.start}T00:00:00.000Z`),
        lte: new Date(`${bounds.end}T00:00:00.000Z`),
      },
    },
  ];
  if (bounds.compStart && bounds.compEnd) {
    dateRanges.push({
      activityDate: {
        gte: new Date(`${bounds.compStart}T00:00:00.000Z`),
        lte: new Date(`${bounds.compEnd}T00:00:00.000Z`),
      },
    });
  }

  const rows = await prisma.activityRecord.findMany({
    where: {
      organizationId,
      OR: dateRanges,
    },
    orderBy: [{ activityDate: "desc" }, { createdAt: "desc" }],
    include: ACTIVITY_USER_SELECT,
  });

  const dtos = rows.map(mapActivityToDto);
  return {
    current: filterActivitiesForPeriod(dtos, organizationId, periodId),
    previous: filterComparisonActivities(dtos, organizationId, periodId),
  };
}

export interface CreateActivityInput {
  name: string;
  facility?: string;
  category: ActivityCategory;
  unit: ActivityUnit;
  quantity: number;
  date: string;
  notes?: string | null;
  factorTier: FactorTier;
  emissionFactorId?: string | null;
  customFactorValue?: number | null;
  factorSource?: string | null;
  factorVersion?: string;
  factorYear?: string;
  geographicApplicability?: string;
  idempotencyKey?: string;
}

function getSourceLabel(tier: FactorTier): string {
  if (tier === "officially_sourced") return "Officially Sourced (User-Cited)";
  if (tier === "org_defined") return "Organization-Defined Factor";
  if (tier === "custom") return "User-Provided Custom Factor";
  return "Illustrative Demo Multiplier";
}

async function resolveFactorAndCompute(
  tx: Prisma.TransactionClient,
  params: {
    organizationId: string;
    category: ActivityCategory;
    unit: ActivityUnit;
    quantity: number;
    date: string;
    factorTier: FactorTier;
    emissionFactorId?: string | null;
    customFactorValue?: number | null;
    factorSource?: string | null;
    factorVersion?: string;
    factorYear?: string;
    geographicApplicability?: string;
  }
) {
  const factorRows = await tx.emissionFactor.findMany({
    where: {
      isActive: true,
      category: CATEGORY_TO_PRISMA[params.category],
      OR: [
        { organizationId: null },
        { organizationId: params.organizationId },
      ],
    },
  });

  const catalogFactors = factorRows.map(mapEmissionFactorToDto);

  let selectedCatalogFactor = params.emissionFactorId
    ? catalogFactors.find((f) => f.id === params.emissionFactorId) ?? null
    : null;

  if (params.emissionFactorId && !selectedCatalogFactor) {
    throw new ApiValidationError(
      "Selected emission factor is inactive, invalid for this category, or outside your organization."
    );
  }

  const hasExplicitCustomInput = Boolean(
    params.customFactorValue &&
      params.customFactorValue > 0 &&
      params.factorSource?.trim()
  );

  if (
    !selectedCatalogFactor &&
    !hasExplicitCustomInput &&
    (params.factorTier === "illustrative" || params.factorTier === "org_defined")
  ) {
    selectedCatalogFactor = selectEmissionFactor(catalogFactors, {
      organizationId: params.organizationId,
      category: params.category,
      unit: params.unit,
      activityDate: params.date,
      preferredTier: params.factorTier,
    });
  }

  if (selectedCatalogFactor) {
    const calc = calculateActivityEmissions({
      category: params.category,
      unit: params.unit,
      quantity: params.quantity,
      factorValue: selectedCatalogFactor.factorValue,
      factorUnit: selectedCatalogFactor.factorUnit,
      factorId: selectedCatalogFactor.id,
      factorCode: selectedCatalogFactor.code,
      factorVersion: selectedCatalogFactor.version,
      factorTier: selectedCatalogFactor.tier,
      factorSource: selectedCatalogFactor.source,
      sourceUnit: selectedCatalogFactor.unit,
    });

    return {
      emissionFactorId: selectedCatalogFactor.id,
      factorTier: selectedCatalogFactor.tier,
      sourceLabel: getSourceLabel(selectedCatalogFactor.tier),
      factorSource: selectedCatalogFactor.source,
      factorVersion: selectedCatalogFactor.version,
      factorYear: selectedCatalogFactor.yearLabel,
      factorEffectiveFrom: new Date(
        `${selectedCatalogFactor.effectiveFrom}T00:00:00.000Z`
      ),
      factorEffectiveTo: selectedCatalogFactor.effectiveTo
        ? new Date(`${selectedCatalogFactor.effectiveTo}T00:00:00.000Z`)
        : null,
      geographicApplicability:
        params.geographicApplicability ?? selectedCatalogFactor.geographicScope,
      calc,
    };
  }

  // Fallback for user-supplied custom / cited factor (validated by Zod)
  const customFactorVal = params.customFactorValue;
  const customSource = params.factorSource?.trim();
  if (!customFactorVal || customFactorVal <= 0 || !customSource) {
    throw new ApiValidationError(
      `No active emission factor found for ${params.category} (${params.unit}) on ${params.date}. Supply a valid factor and citation.`
    );
  }

  const tier =
    params.factorTier === "illustrative" ? "custom" : params.factorTier;
  const calc = calculateActivityEmissions({
    category: params.category,
    unit: params.unit,
    quantity: params.quantity,
    factorValue: customFactorVal,
    factorId: null,
    factorCode: null,
    factorVersion: params.factorVersion ?? "1.0",
    factorTier: tier,
    factorSource: customSource,
    sourceUnit: params.unit,
  });

  return {
    emissionFactorId: null,
    factorTier: tier,
    sourceLabel: getSourceLabel(tier),
    factorSource: customSource,
    factorVersion: params.factorVersion ?? "1.0",
    factorYear: params.factorYear ?? "FY 2026–27",
    factorEffectiveFrom: null,
    factorEffectiveTo: null,
    geographicApplicability: params.geographicApplicability ?? "India",
    calc,
  };
}

export async function createOrganizationActivity(
  organizationId: string,
  actor: ActorIdentity,
  input: CreateActivityInput
): Promise<ActivityRecord> {
  return prisma.$transaction(async (tx) => {
    const org = await tx.organization.findUnique({
      where: { id: organizationId },
      select: { id: true, plantLocation: true },
    });
    if (!org) {
      throw new ApiNotFoundError("Organization not found.");
    }

    if (input.idempotencyKey) {
      const existing = await tx.activityRecord.findUnique({
        where: {
          organizationId_idempotencyKey: {
            organizationId,
            idempotencyKey: input.idempotencyKey,
          },
        },
        include: ACTIVITY_USER_SELECT,
      });
      if (existing) {
        throw new ApiConflictError(
          "Duplicate activity submission detected for this idempotency key."
        );
      }
    }

    const scope = getDefaultScopeForCategory(input.category);
    const resolved = await resolveFactorAndCompute(tx, {
      organizationId,
      category: input.category,
      unit: input.unit,
      quantity: input.quantity,
      date: input.date,
      factorTier: input.factorTier,
      emissionFactorId: input.emissionFactorId,
      customFactorValue: input.customFactorValue,
      factorSource: input.factorSource,
      factorVersion: input.factorVersion,
      factorYear: input.factorYear,
      geographicApplicability:
        input.geographicApplicability ?? org.plantLocation,
    });

    const created = await tx.activityRecord.create({
      data: {
        organizationId,
        emissionFactorId: resolved.emissionFactorId,
        name: input.name,
        facility: input.facility?.trim() || org.plantLocation,
        category: CATEGORY_TO_PRISMA[input.category],
        scope: SCOPE_TO_PRISMA[scope],
        quantity: Number(input.quantity.toFixed(4)),
        unit: UNIT_TO_PRISMA[input.unit],
        co2eKg: resolved.calc.co2eKg,
        activityDate: new Date(`${input.date}T00:00:00.000Z`),
        monthKey: getMonthKeyFromDate(input.date),
        notes: input.notes?.trim() || null,
        sourceLabel: resolved.sourceLabel,
        factorTier: TIER_TO_PRISMA[resolved.factorTier],
        emissionFactorValue: resolved.calc.effectiveFactorValue,
        factorUnit: resolved.calc.effectiveFactorUnit,
        factorSource: resolved.factorSource,
        factorVersion: resolved.factorVersion,
        factorYear: resolved.factorYear,
        factorEffectiveFrom: resolved.factorEffectiveFrom,
        factorEffectiveTo: resolved.factorEffectiveTo,
        geographicApplicability: resolved.geographicApplicability,
        calculationContext: resolved.calc.calculationContext as object,
        verificationStatus: "UNVERIFIED",
        idempotencyKey: input.idempotencyKey ?? null,
        createdById: actor.userId,
        updatedById: actor.userId,
      },
      include: ACTIVITY_USER_SELECT,
    });

    const dto = mapActivityToDto(created);

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "CREATE",
        entityType: "ActivityRecord",
        entityId: created.id,
        afterState: {
          name: dto.name,
          category: dto.category,
          scope: dto.scope,
          quantity: dto.quantity,
          unit: dto.unit,
          co2eKg: dto.co2eKg,
          factorTier: dto.factorTier,
          emissionFactorValue: dto.emissionFactorValue,
        },
      },
      tx
    );

    await tx.notification.create({
      data: {
        organizationId,
        title: `Logged ${dto.category} record`,
        description: `${dto.name} (${(dto.co2eKg / 1000).toFixed(2)} tCO2e) added to ${dto.scope}.`,
        severity: "success",
        href: "/activities",
      },
    });

    return dto;
  });
}

export async function updateOrganizationActivity(
  organizationId: string,
  activityId: string,
  actor: ActorIdentity,
  patch: Partial<CreateActivityInput>
): Promise<ActivityRecord> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.activityRecord.findFirst({
      where: { id: activityId, organizationId },
      include: ACTIVITY_USER_SELECT,
    });
    if (!existing) {
      throw new ApiNotFoundError("Activity record not found.");
    }

    const beforeDto = mapActivityToDto(existing);
    const nextCategory = patch.category ?? beforeDto.category;
    const nextUnit = patch.unit ?? beforeDto.unit;
    if (!isValidUnitForCategory(nextCategory, nextUnit)) {
      throw new ApiValidationError(
        `Unit "${nextUnit}" is not permitted for category "${nextCategory}".`
      );
    }
    const nextQuantity = patch.quantity ?? beforeDto.quantity;
    const nextDate = patch.date ?? beforeDto.date;
    const nextTier = patch.factorTier ?? beforeDto.factorTier;
    const nextScope = getDefaultScopeForCategory(nextCategory);

    const factorChanged =
      patch.category !== undefined ||
      patch.unit !== undefined ||
      patch.quantity !== undefined ||
      patch.date !== undefined ||
      patch.factorTier !== undefined ||
      patch.emissionFactorId !== undefined ||
      patch.customFactorValue !== undefined ||
      patch.factorSource !== undefined;

    const factorReferenceChanged =
      (patch.category !== undefined && patch.category !== beforeDto.category) ||
      (patch.unit !== undefined && patch.unit !== beforeDto.unit) ||
      (patch.factorTier !== undefined && patch.factorTier !== beforeDto.factorTier) ||
      (patch.customFactorValue !== undefined && patch.customFactorValue !== null);

    let calcFields: {
      emissionFactorId: string | null;
      factorTier: FactorTier;
      sourceLabel: string;
      factorSource: string;
      factorVersion: string;
      factorYear: string;
      factorEffectiveFrom: Date | null;
      factorEffectiveTo: Date | null;
      geographicApplicability: string;
      co2eKg: number;
      emissionFactorValue: number;
      factorUnit: string;
      calculationContext: object;
    };

    if (factorChanged) {
      const effectiveFactorId =
        patch.emissionFactorId !== undefined
          ? patch.emissionFactorId
          : factorReferenceChanged
            ? null
            : existing.emissionFactorId;

      const preservePriorManualFactor =
        !factorReferenceChanged &&
        nextTier !== "illustrative" &&
        !effectiveFactorId;

      const resolved = await resolveFactorAndCompute(tx, {
        organizationId,
        category: nextCategory,
        unit: nextUnit,
        quantity: nextQuantity,
        date: nextDate,
        factorTier: nextTier,
        emissionFactorId: effectiveFactorId,
        customFactorValue:
          patch.customFactorValue !== undefined
            ? patch.customFactorValue
            : preservePriorManualFactor
              ? beforeDto.emissionFactorValue
              : null,
        factorSource:
          patch.factorSource !== undefined
            ? patch.factorSource
            : preservePriorManualFactor
              ? beforeDto.factorSource
              : null,
        factorVersion: patch.factorVersion ?? beforeDto.factorVersion,
        factorYear: patch.factorYear ?? beforeDto.factorYear,
        geographicApplicability:
          patch.geographicApplicability ?? beforeDto.geographicApplicability,
      });

      calcFields = {
        emissionFactorId: resolved.emissionFactorId,
        factorTier: resolved.factorTier,
        sourceLabel: resolved.sourceLabel,
        factorSource: resolved.factorSource,
        factorVersion: resolved.factorVersion,
        factorYear: resolved.factorYear,
        factorEffectiveFrom: resolved.factorEffectiveFrom,
        factorEffectiveTo: resolved.factorEffectiveTo,
        geographicApplicability: resolved.geographicApplicability,
        co2eKg: resolved.calc.co2eKg,
        emissionFactorValue: resolved.calc.effectiveFactorValue,
        factorUnit: resolved.calc.effectiveFactorUnit,
        calculationContext: resolved.calc.calculationContext as object,
      };
    } else {
      calcFields = {
        emissionFactorId: existing.emissionFactorId,
        factorTier: beforeDto.factorTier,
        sourceLabel: existing.sourceLabel,
        factorSource: existing.factorSource,
        factorVersion: existing.factorVersion,
        factorYear: existing.factorYear,
        factorEffectiveFrom: existing.factorEffectiveFrom,
        factorEffectiveTo: existing.factorEffectiveTo,
        geographicApplicability:
          patch.geographicApplicability ?? existing.geographicApplicability,
        co2eKg: existing.co2eKg,
        emissionFactorValue: existing.emissionFactorValue,
        factorUnit: existing.factorUnit,
        calculationContext: existing.calculationContext as object,
      };
    }

    const updated = await tx.activityRecord.update({
      where: { id: existing.id },
      data: {
        name: patch.name?.trim() ?? existing.name,
        facility: patch.facility?.trim() ?? existing.facility,
        category: CATEGORY_TO_PRISMA[nextCategory],
        scope: SCOPE_TO_PRISMA[nextScope],
        quantity: Number(nextQuantity.toFixed(4)),
        unit: UNIT_TO_PRISMA[nextUnit],
        activityDate: new Date(`${nextDate}T00:00:00.000Z`),
        monthKey: getMonthKeyFromDate(nextDate),
        notes:
          patch.notes !== undefined
            ? patch.notes?.trim() || null
            : existing.notes,
        emissionFactorId: calcFields.emissionFactorId,
        factorTier: TIER_TO_PRISMA[calcFields.factorTier],
        sourceLabel: calcFields.sourceLabel,
        factorSource: calcFields.factorSource,
        factorVersion: calcFields.factorVersion,
        factorYear: calcFields.factorYear,
        factorEffectiveFrom: calcFields.factorEffectiveFrom,
        factorEffectiveTo: calcFields.factorEffectiveTo,
        geographicApplicability: calcFields.geographicApplicability,
        co2eKg: calcFields.co2eKg,
        emissionFactorValue: calcFields.emissionFactorValue,
        factorUnit: calcFields.factorUnit,
        calculationContext: calcFields.calculationContext,
        // Editing quantitative fields resets verification to UNVERIFIED for audit integrity
        verificationStatus: factorChanged
          ? "UNVERIFIED"
          : existing.verificationStatus,
        verifiedById: factorChanged ? null : existing.verifiedById,
        verifiedAt: factorChanged ? null : existing.verifiedAt,
        updatedById: actor.userId,
      },
      include: ACTIVITY_USER_SELECT,
    });

    const afterDto = mapActivityToDto(updated);

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "UPDATE",
        entityType: "ActivityRecord",
        entityId: updated.id,
        beforeState: {
          name: beforeDto.name,
          quantity: beforeDto.quantity,
          unit: beforeDto.unit,
          co2eKg: beforeDto.co2eKg,
          verificationStatus: beforeDto.verificationStatus,
        },
        afterState: {
          name: afterDto.name,
          quantity: afterDto.quantity,
          unit: afterDto.unit,
          co2eKg: afterDto.co2eKg,
          verificationStatus: afterDto.verificationStatus,
        },
      },
      tx
    );

    return afterDto;
  });
}

export async function verifyOrganizationActivity(
  organizationId: string,
  activityId: string,
  actor: ActorIdentity,
  input: {
    verificationStatus: VerificationStatus;
    verificationNotes?: string | null;
  }
): Promise<ActivityRecord> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.activityRecord.findFirst({
      where: { id: activityId, organizationId },
      include: ACTIVITY_USER_SELECT,
    });
    if (!existing) {
      throw new ApiNotFoundError("Activity record not found.");
    }

    const beforeStatus = existing.verificationStatus;
    const nextPrismaStatus = VERIFICATION_TO_PRISMA[input.verificationStatus];

    const updated = await tx.activityRecord.update({
      where: { id: existing.id },
      data: {
        verificationStatus: nextPrismaStatus,
        verifiedById: actor.userId,
        verifiedAt: new Date(),
        verificationNotes: input.verificationNotes?.trim() || null,
        updatedById: actor.userId,
      },
      include: ACTIVITY_USER_SELECT,
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: input.verificationStatus === "Rejected" ? "REJECT" : "VERIFY",
        entityType: "ActivityRecord",
        entityId: updated.id,
        beforeState: { verificationStatus: beforeStatus },
        afterState: {
          verificationStatus: nextPrismaStatus,
          verificationNotes: updated.verificationNotes,
        },
      },
      tx
    );

    return mapActivityToDto(updated);
  });
}

export async function deleteOrganizationActivity(
  organizationId: string,
  activityId: string,
  actor: ActorIdentity
): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.activityRecord.findFirst({
      where: { id: activityId, organizationId },
    });
    if (!existing) {
      throw new ApiNotFoundError("Activity record not found.");
    }

    await tx.activityRecord.delete({ where: { id: existing.id } });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "DELETE",
        entityType: "ActivityRecord",
        entityId: existing.id,
        beforeState: {
          name: existing.name,
          quantity: existing.quantity,
          co2eKg: existing.co2eKg,
          activityDate: existing.activityDate.toISOString().slice(0, 10),
        },
      },
      tx
    );
  });
}
