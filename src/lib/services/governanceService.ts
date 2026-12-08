import "server-only";
import { randomBytes } from "node:crypto";
import { writeAuditLog } from "@/lib/audit/logger";
import {
  ApiForbiddenError,
  ApiNotFoundError,
  ApiValidationError,
} from "@/lib/auth/context";
import { prisma } from "@/lib/db";
import {
  formatFactorUnit,
  getDefaultScopeForCategory,
} from "@/lib/domain/emissions";
import {
  CATEGORY_TO_PRISMA,
  INITIATIVE_STATUS_TO_PRISMA,
  SCOPE_TO_PRISMA,
  TIER_TO_PRISMA,
  UNIT_TO_PRISMA,
  mapEmissionFactorToDto,
  mapInitiativeToDto,
  mapOrganizationToDto,
} from "@/lib/domain/mappers";
import {
  generateSecureTempPassword,
  hashPassword,
} from "@/lib/security/password";
import { canAssignRole } from "@/lib/security/rbac";
import type { ActorIdentity } from "@/lib/services/activityService";
import type {
  ActivityCategory,
  ActivityUnit,
  AuditLogEntry,
  EmissionFactorRecord,
  EmissionScope,
  InitiativeStatus,
  MembershipRole,
  Organization,
  OrganizationMember,
  ReductionInitiative,
  ScenarioParameters,
} from "@/types/ecotracker";

export async function listOrganizationEmissionFactors(
  organizationId: string
): Promise<EmissionFactorRecord[]> {
  const rows = await prisma.emissionFactor.findMany({
    where: {
      OR: [{ organizationId: null }, { organizationId }],
    },
    orderBy: [{ isActive: "desc" }, { category: "asc" }, { effectiveFrom: "desc" }],
  });
  return rows.map(mapEmissionFactorToDto);
}

export async function createOrganizationEmissionFactor(
  organizationId: string,
  actor: ActorIdentity,
  input: {
    code?: string;
    name: string;
    category: ActivityCategory;
    unit: ActivityUnit;
    factorValue: number;
    tier: "officially_sourced" | "org_defined" | "custom";
    source: string;
    version: string;
    yearLabel: string;
    geographicScope: string;
    effectiveFrom: string;
    effectiveTo?: string | null;
  }
): Promise<EmissionFactorRecord> {
  return prisma.$transaction(async (tx) => {
    const scope = getDefaultScopeForCategory(input.category);
    const code =
      input.code ??
      `ORG_${input.category.replace(/[^A-Z0-9]/gi, "_").toUpperCase()}_${Date.now().toString(36).toUpperCase()}_${randomBytes(2).toString("hex").toUpperCase()}`;

    const created = await tx.emissionFactor.create({
      data: {
        organizationId,
        code,
        name: input.name,
        category: CATEGORY_TO_PRISMA[input.category],
        scope: SCOPE_TO_PRISMA[scope],
        unit: UNIT_TO_PRISMA[input.unit],
        factorValue: Number(input.factorValue.toFixed(6)),
        factorUnit: formatFactorUnit(input.unit),
        tier: TIER_TO_PRISMA[input.tier],
        source: input.source,
        version: input.version,
        yearLabel: input.yearLabel,
        geographicScope: input.geographicScope,
        effectiveFrom: new Date(`${input.effectiveFrom}T00:00:00.000Z`),
        effectiveTo: input.effectiveTo
          ? new Date(`${input.effectiveTo}T00:00:00.000Z`)
          : null,
        isActive: true,
        createdById: actor.userId,
      },
    });

    const dto = mapEmissionFactorToDto(created);

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "FACTOR_CHANGE",
        entityType: "EmissionFactor",
        entityId: created.id,
        afterState: {
          code: dto.code,
          name: dto.name,
          factorValue: dto.factorValue,
          tier: dto.tier,
          source: dto.source,
          version: dto.version,
        },
      },
      tx
    );

    return dto;
  });
}

export async function updateOrganizationEmissionFactor(
  organizationId: string,
  factorId: string,
  actor: ActorIdentity,
  patch: {
    name?: string;
    factorValue?: number;
    source?: string;
    version?: string;
    effectiveTo?: string | null;
    isActive?: boolean;
  }
): Promise<EmissionFactorRecord> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.emissionFactor.findFirst({
      where: { id: factorId, organizationId },
    });
    if (!existing) {
      throw new ApiNotFoundError(
        "Organization emission factor not found or cannot be modified."
      );
    }

    if (patch.effectiveTo) {
      const effectiveFromStr = existing.effectiveFrom.toISOString().slice(0, 10);
      if (patch.effectiveTo < effectiveFromStr) {
        throw new ApiValidationError(
          "effectiveTo must be on or after effectiveFrom."
        );
      }
    }

    const updated = await tx.emissionFactor.update({
      where: { id: existing.id },
      data: {
        name: patch.name ?? existing.name,
        factorValue:
          patch.factorValue !== undefined
            ? Number(patch.factorValue.toFixed(6))
            : existing.factorValue,
        source: patch.source ?? existing.source,
        version: patch.version ?? existing.version,
        effectiveTo:
          patch.effectiveTo !== undefined
            ? patch.effectiveTo
              ? new Date(`${patch.effectiveTo}T00:00:00.000Z`)
              : null
            : existing.effectiveTo,
        isActive: patch.isActive ?? existing.isActive,
      },
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "FACTOR_CHANGE",
        entityType: "EmissionFactor",
        entityId: existing.id,
        beforeState: {
          factorValue: existing.factorValue,
          version: existing.version,
          isActive: existing.isActive,
        },
        afterState: {
          factorValue: updated.factorValue,
          version: updated.version,
          isActive: updated.isActive,
        },
      },
      tx
    );

    return mapEmissionFactorToDto(updated);
  });
}

export async function updateOrganizationProfile(
  organizationId: string,
  actor: ActorIdentity,
  patch: Partial<{
    name: string;
    plantLocation: string;
    state: string;
    sector: string;
    annualRevenueCr: number;
    productionTonnesPerMonth: number;
    employees: number;
    gridRegion: string;
    baselineAnnualTco2e: number;
  }>
): Promise<Organization> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.organization.findUnique({
      where: { id: organizationId },
    });
    if (!existing) throw new ApiNotFoundError("Organization not found.");

    const updated = await tx.organization.update({
      where: { id: organizationId },
      data: patch,
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "SETTINGS_CHANGE",
        entityType: "Organization",
        entityId: organizationId,
        beforeState: {
          name: existing.name,
          annualRevenueCr: existing.annualRevenueCr,
          productionTonnesPerMonth: existing.productionTonnesPerMonth,
        },
        afterState: {
          name: updated.name,
          annualRevenueCr: updated.annualRevenueCr,
          productionTonnesPerMonth: updated.productionTonnesPerMonth,
        },
      },
      tx
    );

    return mapOrganizationToDto(updated);
  });
}

export async function updateOrganizationSettings(
  organizationId: string,
  actor: ActorIdentity,
  patch: {
    alertThresholdPct?: number;
    intensityTargetPerTonne?: number;
    defaultUnitSystem?: "metric-tonnes" | "kilograms";
    notifyWeeklyDigest?: boolean;
    notifySpikeAlerts?: boolean;
  }
) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.organizationSettings.findUnique({
      where: { organizationId },
    });

    const updated = await tx.organizationSettings.upsert({
      where: { organizationId },
      update: patch,
      create: {
        organizationId,
        alertThresholdPct: patch.alertThresholdPct ?? 8,
        intensityTargetPerTonne: patch.intensityTargetPerTonne ?? 0.48,
        defaultUnitSystem: patch.defaultUnitSystem ?? "metric-tonnes",
        notifyWeeklyDigest: patch.notifyWeeklyDigest ?? true,
        notifySpikeAlerts: patch.notifySpikeAlerts ?? true,
      },
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "SETTINGS_CHANGE",
        entityType: "OrganizationSettings",
        entityId: updated.id,
        beforeState: existing
          ? {
              alertThresholdPct: existing.alertThresholdPct,
              intensityTargetPerTonne: existing.intensityTargetPerTonne,
              defaultUnitSystem: existing.defaultUnitSystem,
            }
          : null,
        afterState: {
          alertThresholdPct: updated.alertThresholdPct,
          intensityTargetPerTonne: updated.intensityTargetPerTonne,
          defaultUnitSystem: updated.defaultUnitSystem,
        },
      },
      tx
    );

    return updated;
  });
}

export async function createOrganizationInitiative(
  organizationId: string,
  actor: ActorIdentity,
  input: {
    title: string;
    category: ActivityCategory;
    targetScope: EmissionScope;
    status: InitiativeStatus;
    adoptionPct: number;
    maxAnnualAbatementTco2e: number;
    owner: string;
    timeline: string;
    description: string;
  }
): Promise<ReductionInitiative> {
  return prisma.$transaction(async (tx) => {
    const created = await tx.reductionInitiative.create({
      data: {
        organizationId,
        title: input.title,
        category: CATEGORY_TO_PRISMA[input.category],
        targetScope: SCOPE_TO_PRISMA[input.targetScope],
        status: INITIATIVE_STATUS_TO_PRISMA[input.status],
        adoptionPct: input.status === "Completed" ? 100 : input.adoptionPct,
        maxAnnualAbatementTco2e: input.maxAnnualAbatementTco2e,
        ownerName: input.owner,
        timeline: input.timeline,
        description: input.description,
      },
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "CREATE",
        entityType: "ReductionInitiative",
        entityId: created.id,
        afterState: {
          title: created.title,
          status: created.status,
          maxAnnualAbatementTco2e: created.maxAnnualAbatementTco2e,
        },
      },
      tx
    );

    return mapInitiativeToDto(created);
  });
}

export async function updateOrganizationInitiative(
  organizationId: string,
  initiativeId: string,
  actor: ActorIdentity,
  patch: {
    title?: string;
    status?: InitiativeStatus;
    adoptionPct?: number;
    maxAnnualAbatementTco2e?: number;
    owner?: string;
    timeline?: string;
    description?: string;
  }
): Promise<ReductionInitiative> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.reductionInitiative.findFirst({
      where: { id: initiativeId, organizationId },
    });
    if (!existing) {
      throw new ApiNotFoundError("Reduction initiative not found.");
    }

    const nextStatus = patch.status
      ? INITIATIVE_STATUS_TO_PRISMA[patch.status]
      : existing.status;

    const updated = await tx.reductionInitiative.update({
      where: { id: existing.id },
      data: {
        title: patch.title ?? existing.title,
        status: nextStatus,
        adoptionPct:
          nextStatus === "COMPLETED"
            ? 100
            : (patch.adoptionPct ?? existing.adoptionPct),
        maxAnnualAbatementTco2e:
          patch.maxAnnualAbatementTco2e ?? existing.maxAnnualAbatementTco2e,
        ownerName: patch.owner ?? existing.ownerName,
        timeline: patch.timeline ?? existing.timeline,
        description: patch.description ?? existing.description,
      },
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "UPDATE",
        entityType: "ReductionInitiative",
        entityId: existing.id,
        beforeState: {
          status: existing.status,
          adoptionPct: existing.adoptionPct,
        },
        afterState: {
          status: updated.status,
          adoptionPct: updated.adoptionPct,
        },
      },
      tx
    );

    return mapInitiativeToDto(updated);
  });
}

export async function updateOrganizationScenario(
  organizationId: string,
  actor: ActorIdentity,
  patch: Partial<ScenarioParameters>
): Promise<ScenarioParameters> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.plannerScenario.findFirst({
      where: { organizationId, isDefault: true },
    });

    const updated = existing
      ? await tx.plannerScenario.update({
          where: { id: existing.id },
          data: patch,
        })
      : await tx.plannerScenario.create({
          data: {
            organizationId,
            name: "Active Scenario",
            isDefault: true,
            electricityReductionPct: patch.electricityReductionPct ?? 15,
            dieselReductionPct: patch.dieselReductionPct ?? 20,
            travelReductionPct: patch.travelReductionPct ?? 25,
            wasteReductionPct: patch.wasteReductionPct ?? 30,
            renewableElectricityPct: patch.renewableElectricityPct ?? 40,
          },
        });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "SCENARIO_CHANGE",
        entityType: "PlannerScenario",
        entityId: updated.id,
        afterState: {
          electricityReductionPct: updated.electricityReductionPct,
          dieselReductionPct: updated.dieselReductionPct,
          travelReductionPct: updated.travelReductionPct,
          wasteReductionPct: updated.wasteReductionPct,
          renewableElectricityPct: updated.renewableElectricityPct,
        },
      },
      tx
    );

    return {
      electricityReductionPct: updated.electricityReductionPct,
      dieselReductionPct: updated.dieselReductionPct,
      travelReductionPct: updated.travelReductionPct,
      wasteReductionPct: updated.wasteReductionPct,
      renewableElectricityPct: updated.renewableElectricityPct,
    };
  });
}

export async function listOrganizationMembers(
  organizationId: string
): Promise<OrganizationMember[]> {
  const rows = await prisma.organizationMembership.findMany({
    where: { organizationId },
    include: {
      user: {
        select: { id: true, email: true, name: true, isActive: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return rows.map((r) => ({
    id: r.id,
    userId: r.user.id,
    email: r.user.email,
    name: r.user.name,
    role: r.role,
    isActive: r.user.isActive,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function addOrganizationMember(
  organizationId: string,
  actor: ActorIdentity & { role: MembershipRole },
  input: {
    email: string;
    name: string;
    password?: string;
    role: MembershipRole;
  }
): Promise<OrganizationMember> {
  return prisma.$transaction(async (tx) => {
    const email = input.email.toLowerCase();
    let user = await tx.user.findUnique({ where: { email } });

    const existingMembership = user
      ? await tx.organizationMembership.findUnique({
          where: {
            userId_organizationId: {
              userId: user.id,
              organizationId,
            },
          },
        })
      : null;

    if (
      !canAssignRole(
        actor.role,
        existingMembership?.role ?? null,
        input.role
      )
    ) {
      throw new ApiForbiddenError(
        existingMembership
          ? `Role "${actor.role}" cannot change a "${existingMembership.role}" member to "${input.role}".`
          : `Role "${actor.role}" cannot assign role "${input.role}".`
      );
    }

    if (existingMembership?.role === "OWNER" && input.role !== "OWNER") {
      const ownerCount = await tx.organizationMembership.count({
        where: { organizationId, role: "OWNER" },
      });
      if (ownerCount <= 1) {
        throw new ApiValidationError(
          "Organization must retain at least one OWNER."
        );
      }
    }

    if (!user) {
      const initialPassword = input.password
        ? await hashPassword(input.password)
        : await hashPassword(generateSecureTempPassword());
      user = await tx.user.create({
        data: {
          email,
          name: input.name,
          passwordHash: initialPassword,
          isActive: true,
        },
      });
    }

    const membership = await tx.organizationMembership.upsert({
      where: {
        userId_organizationId: {
          userId: user.id,
          organizationId,
        },
      },
      update: { role: input.role },
      create: {
        userId: user.id,
        organizationId,
        role: input.role,
      },
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "MEMBERSHIP_CHANGE",
        entityType: "OrganizationMembership",
        entityId: membership.id,
        beforeState: existingMembership
          ? { role: existingMembership.role, memberEmail: user.email }
          : null,
        afterState: {
          memberEmail: user.email,
          role: membership.role,
        },
      },
      tx
    );

    return {
      id: membership.id,
      userId: user.id,
      email: user.email,
      name: user.name,
      role: membership.role,
      isActive: user.isActive,
      createdAt: membership.createdAt.toISOString(),
    };
  });
}

export async function updateOrganizationMemberRole(
  organizationId: string,
  membershipId: string,
  actor: ActorIdentity & { role: MembershipRole },
  newRole: MembershipRole
): Promise<OrganizationMember> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.organizationMembership.findFirst({
      where: { id: membershipId, organizationId },
      include: {
        user: { select: { id: true, email: true, name: true, isActive: true } },
      },
    });

    if (!existing) {
      throw new ApiNotFoundError("Organization member not found.");
    }

    if (!canAssignRole(actor.role, existing.role, newRole)) {
      throw new ApiForbiddenError(
        `Role "${actor.role}" cannot change a "${existing.role}" member to "${newRole}".`
      );
    }

    if (existing.role === "OWNER" && newRole !== "OWNER") {
      const ownerCount = await tx.organizationMembership.count({
        where: { organizationId, role: "OWNER" },
      });
      if (ownerCount <= 1) {
        throw new ApiValidationError(
          "Organization must retain at least one OWNER."
        );
      }
    }

    const updated = await tx.organizationMembership.update({
      where: { id: existing.id },
      data: { role: newRole },
    });

    await writeAuditLog(
      {
        organizationId,
        actorId: actor.userId,
        actorEmail: actor.email,
        actorName: actor.name,
        action: "MEMBERSHIP_CHANGE",
        entityType: "OrganizationMembership",
        entityId: existing.id,
        beforeState: { role: existing.role, memberEmail: existing.user.email },
        afterState: { role: updated.role, memberEmail: existing.user.email },
      },
      tx
    );

    return {
      id: updated.id,
      userId: existing.user.id,
      email: existing.user.email,
      name: existing.user.name,
      role: updated.role,
      isActive: existing.user.isActive,
      createdAt: updated.createdAt.toISOString(),
    };
  });
}

export async function listOrganizationAuditLogs(
  organizationId: string,
  page = 1,
  pageSize = 25
): Promise<{
  items: AuditLogEntry[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const safePage = Math.max(1, page);
  const safeSize = Math.min(100, Math.max(1, pageSize));

  const [total, rows] = await Promise.all([
    prisma.auditLog.count({ where: { organizationId } }),
    prisma.auditLog.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      skip: (safePage - 1) * safeSize,
      take: safeSize,
    }),
  ]);

  return {
    items: rows.map((a) => ({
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
    })),
    total,
    page: safePage,
    pageSize: safeSize,
    totalPages: Math.max(1, Math.ceil(total / safeSize)),
  };
}
