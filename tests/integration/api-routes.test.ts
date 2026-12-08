import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { hashPassword } from "@/lib/security/password";
import { resetRateLimitsForTests } from "@/lib/security/rateLimit";
import type { MembershipRole } from "@/types/ecotracker";

interface MockUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  isActive: boolean;
}

interface MockOrg {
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
}

interface MockMembership {
  id: string;
  userId: string;
  organizationId: string;
  role: MembershipRole;
  createdAt: Date;
}

interface MockSession {
  id: string;
  tokenHash: string;
  userId: string;
  activeOrganizationId: string | null;
  expiresAt: Date;
  revokedAt: Date | null;
}

interface MockActivity {
  id: string;
  organizationId: string;
  emissionFactorId: string | null;
  name: string;
  facility: string;
  category: string;
  scope: string;
  quantity: number;
  unit: string;
  co2eKg: number;
  activityDate: Date;
  monthKey: string;
  notes: string | null;
  sourceLabel: string;
  factorTier: string;
  emissionFactorValue: number;
  factorUnit: string;
  factorSource: string;
  factorVersion: string;
  factorYear: string;
  factorEffectiveFrom: Date | null;
  factorEffectiveTo: Date | null;
  geographicApplicability: string;
  calculationContext: unknown;
  verificationStatus: string;
  verifiedById: string | null;
  verifiedAt: Date | null;
  verificationNotes: string | null;
  idempotencyKey: string | null;
  createdById: string | null;
  updatedById: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockAuditLog {
  id: string;
  organizationId: string;
  actorId: string | null;
  actorEmail: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeState?: unknown;
  afterState?: unknown;
  metadata?: unknown;
  createdAt: Date;
}

const state = {
  users: [] as MockUser[],
  orgs: [] as MockOrg[],
  memberships: [] as MockMembership[],
  sessions: [] as MockSession[],
  activities: [] as MockActivity[],
  auditLogs: [] as MockAuditLog[],
  notifications: [] as Array<Record<string, unknown>>,
  factors: [] as Array<Record<string, unknown>>,
  currentCookie: "" as string,
  failNextAuditInsert: false,
};

async function seedMockStore() {
  const pwHash = await hashPassword("TestPass!2026");
  state.users = [
    {
      id: "user-owner-1",
      email: "owner@org1.test",
      name: "Org1 Owner",
      passwordHash: pwHash,
      isActive: true,
    },
    {
      id: "user-admin-1",
      email: "admin@org1.test",
      name: "Org1 Admin",
      passwordHash: pwHash,
      isActive: true,
    },
    {
      id: "user-analyst-1",
      email: "analyst@org1.test",
      name: "Org1 Analyst",
      passwordHash: pwHash,
      isActive: true,
    },
    {
      id: "user-viewer-1",
      email: "viewer@org1.test",
      name: "Org1 Viewer",
      passwordHash: pwHash,
      isActive: true,
    },
    {
      id: "user-owner-2",
      email: "owner@org2.test",
      name: "Org2 Owner",
      passwordHash: pwHash,
      isActive: true,
    },
  ];

  state.orgs = [
    {
      id: "org-1",
      slug: "org-1",
      name: "Org One Manufacturing",
      plantLocation: "Pune, India",
      state: "Maharashtra",
      sector: "Forging",
      annualRevenueCr: 100,
      productionTonnesPerMonth: 500,
      employees: 200,
      gridRegion: "Western Grid",
      baselineAnnualTco2e: 3000,
      isDemo: false,
    },
    {
      id: "org-2",
      slug: "org-2",
      name: "Org Two Textiles",
      plantLocation: "Surat, India",
      state: "Gujarat",
      sector: "Textiles",
      annualRevenueCr: 150,
      productionTonnesPerMonth: 700,
      employees: 300,
      gridRegion: "Western Grid",
      baselineAnnualTco2e: 4500,
      isDemo: false,
    },
  ];

  state.memberships = [
    { id: "mem-1", userId: "user-owner-1", organizationId: "org-1", role: "OWNER", createdAt: new Date() },
    { id: "mem-2", userId: "user-admin-1", organizationId: "org-1", role: "ADMIN", createdAt: new Date() },
    { id: "mem-3", userId: "user-analyst-1", organizationId: "org-1", role: "ANALYST", createdAt: new Date() },
    { id: "mem-4", userId: "user-viewer-1", organizationId: "org-1", role: "VIEWER", createdAt: new Date() },
    { id: "mem-5", userId: "user-owner-2", organizationId: "org-2", role: "OWNER", createdAt: new Date() },
  ];

  state.sessions = [];
  state.factors = [
    {
      id: "ef-elec",
      organizationId: null,
      code: "DEMO_ELEC",
      name: "Demo Grid Electricity",
      category: "ELECTRICITY",
      scope: "SCOPE_2",
      unit: "KWH",
      factorValue: 0.72,
      factorUnit: "kgCO2e / kWh",
      tier: "ILLUSTRATIVE",
      source: "Demo Grid",
      version: "1.0",
      yearLabel: "FY26",
      geographicScope: "India",
      effectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      effectiveTo: null,
      isActive: true,
    },
  ];

  state.activities = [
    {
      id: "act_org2_secret",
      organizationId: "org-2",
      emissionFactorId: "ef-elec",
      name: "Org2 Private Grid Meter",
      facility: "Surat Plant",
      category: "ELECTRICITY",
      scope: "SCOPE_2",
      quantity: 5000,
      unit: "KWH",
      co2eKg: 3600,
      activityDate: new Date("2026-10-15T00:00:00.000Z"),
      monthKey: "Oct",
      notes: "Confidential Org2 note",
      sourceLabel: "Illustrative Demo Multiplier",
      factorTier: "ILLUSTRATIVE",
      emissionFactorValue: 0.72,
      factorUnit: "kgCO2e / kWh",
      factorSource: "Demo Grid",
      factorVersion: "1.0",
      factorYear: "FY26",
      factorEffectiveFrom: new Date("2025-04-01T00:00:00.000Z"),
      factorEffectiveTo: null,
      geographicApplicability: "Surat, India",
      calculationContext: { formula: "5,000 kWh × 0.72 = 3,600 kgCO2e" },
      verificationStatus: "UNVERIFIED",
      verifiedById: null,
      verifiedAt: null,
      verificationNotes: null,
      idempotencyKey: null,
      createdById: "user-owner-2",
      updatedById: "user-owner-2",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  state.auditLogs = [];
  state.notifications = [];
  state.currentCookie = "";
  state.failNextAuditInsert = false;
}

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "ecotracker_session" && state.currentCookie
        ? { name, value: state.currentCookie }
        : undefined,
  }),
}));

function buildMockTx(
  activitiesRef: MockActivity[],
  auditRef: MockAuditLog[],
  notifRef: Array<Record<string, unknown>>,
  membershipsRef: MockMembership[]
) {
  return {
    organization: {
      findUnique: async ({ where }: { where: { id: string } }) =>
        state.orgs.find((o) => o.id === where.id) ?? null,
    },
    emissionFactor: {
      findMany: async () => state.factors,
    },
    activityRecord: {
      findUnique: async ({
        where,
      }: {
        where: {
          organizationId_idempotencyKey?: {
            organizationId: string;
            idempotencyKey: string;
          };
        };
      }) => {
        if (!where.organizationId_idempotencyKey) return null;
        return (
          activitiesRef.find(
            (a) =>
              a.organizationId ===
                where.organizationId_idempotencyKey?.organizationId &&
              a.idempotencyKey ===
                where.organizationId_idempotencyKey?.idempotencyKey
          ) ?? null
        );
      },
      findFirst: async ({
        where,
      }: {
        where: { id: string; organizationId: string };
      }) =>
        activitiesRef.find(
          (a) =>
            a.id === where.id && a.organizationId === where.organizationId
        ) ?? null,
      create: async ({ data }: { data: Omit<MockActivity, "id" | "createdAt" | "updatedAt"> }) => {
        const rec: MockActivity = {
          ...data,
          id: `act_${activitiesRef.length + 1}_${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        activitiesRef.push(rec);
        return {
          ...rec,
          createdBy: { name: "Test Actor" },
          updatedBy: { name: "Test Actor" },
          verifiedBy: null,
        };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Partial<MockActivity>;
      }) => {
        const idx = activitiesRef.findIndex((a) => a.id === where.id);
        activitiesRef[idx] = {
          ...activitiesRef[idx],
          ...data,
          updatedAt: new Date(),
        };
        return {
          ...activitiesRef[idx],
          createdBy: { name: "Test Actor" },
          updatedBy: { name: "Test Actor" },
          verifiedBy: activitiesRef[idx].verifiedById
            ? { name: "Test Verifier" }
            : null,
        };
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const idx = activitiesRef.findIndex((a) => a.id === where.id);
        if (idx >= 0) activitiesRef.splice(idx, 1);
      },
    },
    auditLog: {
      create: async ({ data }: { data: Omit<MockAuditLog, "id" | "createdAt"> }) => {
        if (state.failNextAuditInsert) {
          state.failNextAuditInsert = false;
          throw new Error("Simulated audit failure for transaction rollback test");
        }
        const row: MockAuditLog = {
          ...data,
          id: `aud_${auditRef.length + 1}`,
          createdAt: new Date(),
        };
        auditRef.push(row);
        return row;
      },
    },
    notification: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        notifRef.push(data);
        return data;
      },
    },
    user: {
      findUnique: async ({ where }: { where: { email: string } }) =>
        state.users.find((u) => u.email === where.email) ?? null,
      create: async ({ data }: { data: Omit<MockUser, "id"> }) => {
        const u: MockUser = { ...data, id: `user_${state.users.length + 1}` };
        state.users.push(u);
        return u;
      },
    },
    organizationMembership: {
      findFirst: async ({
        where,
      }: {
        where: { id: string; organizationId: string };
      }) => {
        const m = membershipsRef.find(
          (x) => x.id === where.id && x.organizationId === where.organizationId
        );
        if (!m) return null;
        const user = state.users.find((u) => u.id === m.userId)!;
        return { ...m, user };
      },
      upsert: async ({
        where,
        update,
        create,
      }: {
        where: { userId_organizationId: { userId: string; organizationId: string } };
        update: { role: MembershipRole };
        create: { userId: string; organizationId: string; role: MembershipRole };
      }) => {
        const existing = membershipsRef.find(
          (m) =>
            m.userId === where.userId_organizationId.userId &&
            m.organizationId === where.userId_organizationId.organizationId
        );
        if (existing) {
          existing.role = update.role;
          return existing;
        }
        const created: MockMembership = {
          id: `mem_${membershipsRef.length + 1}`,
          ...create,
          createdAt: new Date(),
        };
        membershipsRef.push(created);
        return created;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: { role: MembershipRole };
      }) => {
        const m = membershipsRef.find((x) => x.id === where.id)!;
        m.role = data.role;
        return m;
      },
    },
  };
}

vi.mock("@/lib/db", () => ({
  isDatabaseConfigured: () => true,
  prisma: {
    $transaction: async <T>(fn: (tx: unknown) => Promise<T>): Promise<T> => {
      // Snapshot arrays so failed transactions truly roll back
      const actSnap = state.activities.map((a) => ({ ...a }));
      const audSnap = state.auditLogs.map((a) => ({ ...a }));
      const notifSnap = [...state.notifications];
      const memSnap = state.memberships.map((m) => ({ ...m }));
      const tx = buildMockTx(actSnap, audSnap, notifSnap, memSnap);
      const res = await fn(tx);
      state.activities = actSnap;
      state.auditLogs = audSnap;
      state.notifications = notifSnap;
      state.memberships = memSnap;
      return res;
    },
    user: {
      findUnique: async ({ where }: { where: { email: string } }) => {
        const user = state.users.find((u) => u.email === where.email);
        if (!user) return null;
        const memberships = state.memberships
          .filter((m) => m.userId === user.id)
          .map((m) => ({
            ...m,
            organization: state.orgs.find((o) => o.id === m.organizationId)!,
          }));
        return { ...user, memberships };
      },
      update: async () => ({}),
    },
    session: {
      create: async ({ data }: { data: Omit<MockSession, "id" | "revokedAt"> }) => {
        const s: MockSession = {
          ...data,
          id: `sess_${state.sessions.length + 1}`,
          revokedAt: null,
        };
        state.sessions.push(s);
        return s;
      },
      findUnique: async ({ where }: { where: { tokenHash: string } }) => {
        const s = state.sessions.find((x) => x.tokenHash === where.tokenHash);
        if (!s) return null;
        const user = state.users.find((u) => u.id === s.userId)!;
        const memberships = state.memberships
          .filter((m) => m.userId === user.id)
          .map((m) => ({
            ...m,
            organization: state.orgs.find((o) => o.id === m.organizationId)!,
          }));
        return { ...s, user: { ...user, memberships } };
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Partial<MockSession>;
      }) => {
        const s = state.sessions.find((x) => x.id === where.id)!;
        Object.assign(s, data);
        return s;
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: { tokenHash: string; revokedAt: null };
        data: { revokedAt: Date };
      }) => {
        for (const s of state.sessions) {
          if (s.tokenHash === where.tokenHash && s.revokedAt === null) {
            s.revokedAt = data.revokedAt;
          }
        }
        return { count: 1 };
      },
    },
    organization: {
      findUnique: async ({ where }: { where: { id: string } }) =>
        state.orgs.find((o) => o.id === where.id) ?? null,
    },
    organizationMembership: {
      findUnique: async ({
        where,
      }: {
        where: { userId_organizationId: { userId: string; organizationId: string } };
      }) => {
        const m = state.memberships.find(
          (x) =>
            x.userId === where.userId_organizationId.userId &&
            x.organizationId === where.userId_organizationId.organizationId
        );
        if (!m) return null;
        return {
          ...m,
          organization: state.orgs.find((o) => o.id === m.organizationId)!,
        };
      },
    },
    organizationSettings: {
      findUnique: async () => null,
    },
    plannerScenario: {
      findFirst: async () => null,
    },
    reductionInitiative: {
      findMany: async () => [],
    },
    emissionFactor: {
      findMany: async () => state.factors,
    },
    notification: {
      findMany: async () => [],
    },
    auditLog: {
      create: async ({ data }: { data: Omit<MockAuditLog, "id" | "createdAt"> }) => {
        const row: MockAuditLog = {
          ...data,
          id: `aud_${state.auditLogs.length + 1}`,
          createdAt: new Date(),
        };
        state.auditLogs.push(row);
        return row;
      },
      count: async ({ where }: { where: { organizationId: string } }) =>
        state.auditLogs.filter((a) => a.organizationId === where.organizationId)
          .length,
      findMany: async ({ where }: { where: { organizationId: string } }) =>
        state.auditLogs.filter((a) => a.organizationId === where.organizationId),
    },
    activityRecord: {
      count: async ({ where }: { where: { organizationId: string } }) =>
        state.activities.filter((a) => a.organizationId === where.organizationId)
          .length,
      findMany: async ({ where }: { where: { organizationId: string } }) =>
        state.activities
          .filter((a) => a.organizationId === where.organizationId)
          .map((a) => ({
            ...a,
            createdBy: { name: "Test Actor" },
            updatedBy: { name: "Test Actor" },
            verifiedBy: null,
          })),
    },
  },
}));

import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { POST as switchOrgPost } from "@/app/api/auth/switch-organization/route";
import { GET as activitiesGet, POST as activitiesPost } from "@/app/api/activities/route";
import { DELETE as activityDelete, PATCH as activityPatch } from "@/app/api/activities/[id]/route";
import { POST as activityVerify } from "@/app/api/activities/[id]/verify/route";
import { GET as auditGet } from "@/app/api/audit/route";
import { POST as membersPost } from "@/app/api/members/route";
import { PATCH as memberPatch } from "@/app/api/members/[id]/route";
import { GET as reportsGet } from "@/app/api/reports/route";

async function loginAs(email: string) {
  const req = new Request("http://localhost:3000/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "TestPass!2026" }),
  });
  const res = await loginPost(req);
  expect(res.status).toBe(200);
  const setCookie = res.headers.get("set-cookie") ?? "";
  const match = setCookie.match(/ecotracker_session=([^;]+)/);
  expect(match?.[1]).toBeTruthy();
  state.currentCookie = decodeURIComponent(match![1]);
}

describe("API Integration, Tenant Isolation, Audit & Security Tests", () => {
  beforeEach(async () => {
    resetRateLimitsForTests();
    await seedMockStore();
  });

  it("rejects unauthenticated requests to protected endpoints with 401", async () => {
    const res = await activitiesGet(
      new NextRequest("http://localhost:3000/api/activities")
    );
    expect(res.status).toBe(401);

    const auditRes = await auditGet(
      new NextRequest("http://localhost:3000/api/audit")
    );
    expect(auditRes.status).toBe(401);
  });

  it("rate-limits repeated login attempts with 429 and Retry-After", async () => {
    for (let i = 0; i < 10; i++) {
      const res = await loginPost(
        new Request("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email: "owner@org1.test",
            password: "WrongPassword123!",
          }),
        })
      );
      expect(res.status).toBe(401);
    }

    const blocked = await loginPost(
      new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: "owner@org1.test",
          password: "WrongPassword123!",
        }),
      })
    );
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("invalidates session on logout so subsequent requests fail with 401", async () => {
    await loginAs("owner@org1.test");
    const okRes = await activitiesGet(
      new NextRequest("http://localhost:3000/api/activities")
    );
    expect(okRes.status).toBe(200);

    const logoutRes = await logoutPost();
    expect(logoutRes.status).toBe(200);

    const afterLogout = await activitiesGet(
      new NextRequest("http://localhost:3000/api/activities")
    );
    expect(afterLogout.status).toBe(401);
  });

  it("performs Activity CRUD with server-side calculation, verification, and audit logging", async () => {
    await loginAs("owner@org1.test");

    // Create activity (server computes 1000 * 0.72 = 720 kgCO2e)
    const createRes = await activitiesPost(
      new NextRequest("http://localhost:3000/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "CNC Bay 1 Grid Meter",
          category: "Electricity",
          unit: "kWh",
          quantity: 1000,
          date: "2026-10-20",
          factorTier: "illustrative",
          notes: "Meter reading #88",
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const createdJson = (await createRes.json()) as {
      data: { activity: { id: string; co2eKg: number; verificationStatus: string } };
    };
    const actId = createdJson.data.activity.id;
    expect(createdJson.data.activity.co2eKg).toBe(720);
    expect(createdJson.data.activity.verificationStatus).toBe("Unverified");

    // Verify activity
    const verifyRes = await activityVerify(
      new NextRequest(`http://localhost:3000/api/activities/${actId}/verify`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          verificationStatus: "Verified",
          verificationNotes: "Matched utility bill",
        }),
      }),
      { params: Promise.resolve({ id: actId }) }
    );
    expect(verifyRes.status).toBe(200);
    const verifyJson = (await verifyRes.json()) as {
      data: { activity: { verificationStatus: string } };
    };
    expect(verifyJson.data.activity.verificationStatus).toBe("Verified");

    // Update quantity -> recalculates CO2e & resets verification to Unverified
    const patchRes = await activityPatch(
      new NextRequest(`http://localhost:3000/api/activities/${actId}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quantity: 2000 }),
      }),
      { params: Promise.resolve({ id: actId }) }
    );
    expect(patchRes.status).toBe(200);
    const patchJson = (await patchRes.json()) as {
      data: { activity: { co2eKg: number; verificationStatus: string } };
    };
    expect(patchJson.data.activity.co2eKg).toBe(1440);
    expect(patchJson.data.activity.verificationStatus).toBe("Unverified");

    // Delete activity
    const delRes = await activityDelete(
      new NextRequest(`http://localhost:3000/api/activities/${actId}`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: actId }) }
    );
    expect(delRes.status).toBe(200);

    // Check immutable audit trail captured LOGIN, CREATE, VERIFY, UPDATE, DELETE
    const actions = state.auditLogs
      .filter((l) => l.organizationId === "org-1")
      .map((l) => l.action);
    expect(actions).toEqual(["LOGIN", "CREATE", "VERIFY", "UPDATE", "DELETE"]);
  });

  it("rolls back DB transaction cleanly when audit log insert fails", async () => {
    await loginAs("owner@org1.test");
    const countBefore = state.activities.length;
    state.failNextAuditInsert = true;

    const res = await activitiesPost(
      new NextRequest("http://localhost:3000/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Should Rollback",
          category: "Electricity",
          unit: "kWh",
          quantity: 500,
          date: "2026-10-20",
          factorTier: "illustrative",
        }),
      })
    );
    expect(res.status).toBe(500);
    expect(state.activities.length).toBe(countBefore);
  });

  it("blocks cross-organization IDOR and unauthorized organization switching", async () => {
    await loginAs("owner@org1.test");

    // List only returns org-1 records, never org-2
    const listRes = await activitiesGet(
      new NextRequest("http://localhost:3000/api/activities")
    );
    const listJson = (await listRes.json()) as {
      data: { items: Array<{ id: string }> };
    };
    expect(listJson.data.items.some((i) => i.id === "act_org2_secret")).toBe(
      false
    );

    // Cross-org PATCH -> 404
    const patchOther = await activityPatch(
      new NextRequest("http://localhost:3000/api/activities/act_org2_secret", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quantity: 1 }),
      }),
      { params: Promise.resolve({ id: "act_org2_secret" }) }
    );
    expect(patchOther.status).toBe(404);

    // Cross-org DELETE -> 404
    const delOther = await activityDelete(
      new NextRequest("http://localhost:3000/api/activities/act_org2_secret", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "act_org2_secret" }) }
    );
    expect(delOther.status).toBe(404);

    // Switch organization to org-2 without membership -> 403
    const switchRes = await switchOrgPost(
      new Request("http://localhost:3000/api/auth/switch-organization", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ organizationId: "org-2" }),
      })
    );
    expect(switchRes.status).toBe(403);
  });

  it("blocks mass assignment, malformed payloads, and invalid IDs", async () => {
    await loginAs("owner@org1.test");

    // Invalid ID format -> 400
    const badId = await activityPatch(
      new NextRequest("http://localhost:3000/api/activities/bad$id;drop", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quantity: 10 }),
      }),
      { params: Promise.resolve({ id: "bad$id;drop" }) }
    );
    expect(badId.status).toBe(400);

    // Mass assignment attempt -> 400
    const massAssign = await activitiesPost(
      new NextRequest("http://localhost:3000/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Sneaky Record",
          category: "Electricity",
          unit: "kWh",
          quantity: 100,
          date: "2026-10-20",
          factorTier: "illustrative",
          organizationId: "org-2",
          co2eKg: 1,
        }),
      })
    );
    expect(massAssign.status).toBe(400);

    // Malformed JSON -> 400
    const badJson = await activitiesPost(
      new NextRequest("http://localhost:3000/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{bad json",
      })
    );
    expect(badJson.status).toBe(400);
  });

  it("prevents role escalation across Viewer, Analyst, and Admin roles", async () => {
    // VIEWER cannot create activities
    await loginAs("viewer@org1.test");
    const viewerCreate = await activitiesPost(
      new NextRequest("http://localhost:3000/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "Viewer Attempt",
          category: "Electricity",
          unit: "kWh",
          quantity: 100,
          date: "2026-10-20",
          factorTier: "illustrative",
        }),
      })
    );
    expect(viewerCreate.status).toBe(403);

    // ANALYST can create, but cannot verify, delete, or add members
    await loginAs("analyst@org1.test");
    const analystCreate = await activitiesPost(
      new NextRequest("http://localhost:3000/api/activities", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: "=CMD|'/C calc'!A0",
          category: "Electricity",
          unit: "kWh",
          quantity: 100,
          date: "2026-10-20",
          factorTier: "illustrative",
        }),
      })
    );
    expect(analystCreate.status).toBe(201);
    const createdId = (
      (await analystCreate.json()) as { data: { activity: { id: string } } }
    ).data.activity.id;

    const analystVerify = await activityVerify(
      new NextRequest(
        `http://localhost:3000/api/activities/${createdId}/verify`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ verificationStatus: "Verified" }),
        }
      ),
      { params: Promise.resolve({ id: createdId }) }
    );
    expect(analystVerify.status).toBe(403);

    const analystDelete = await activityDelete(
      new NextRequest(`http://localhost:3000/api/activities/${createdId}`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: createdId }) }
    );
    expect(analystDelete.status).toBe(403);

    const analystAddMember = await membersPost(
      new NextRequest("http://localhost:3000/api/members", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: "hacker@org1.test",
          name: "Hacker",
          role: "OWNER",
        }),
      })
    );
    expect(analystAddMember.status).toBe(403);

    // Verify CSV export neutralizes the formula-injection activity name
    const csvRes = await reportsGet(
      new NextRequest(
        "http://localhost:3000/api/reports?periodId=FY26_27_YTD&format=csv"
      )
    );
    expect(csvRes.status).toBe(200);
    const csvText = await csvRes.text();
    expect(csvText).toContain("'=CMD|'/C calc'!A0");

    // ADMIN cannot promote a member to OWNER or demote OWNER
    await loginAs("admin@org1.test");
    const adminEscalate = await memberPatch(
      new NextRequest("http://localhost:3000/api/members/mem-4", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: "OWNER" }),
      }),
      { params: Promise.resolve({ id: "mem-4" }) }
    );
    expect(adminEscalate.status).toBe(403);

    const adminDemoteOwner = await memberPatch(
      new NextRequest("http://localhost:3000/api/members/mem-1", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ role: "VIEWER" }),
      }),
      { params: Promise.resolve({ id: "mem-1" }) }
    );
    expect(adminDemoteOwner.status).toBe(403);
  });
});
