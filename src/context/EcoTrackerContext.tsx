"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  DEFAULT_SCENARIO_PARAMETERS,
  DEFAULT_WORKSPACE_SETTINGS,
  DEMO_ORGANIZATIONS,
  INITIAL_DEMO_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_REDUCTION_INITIATIVES,
} from "@/data/demoData";
import { ClientApiError, apiRequest } from "@/lib/api/client";
import {
  computeCategoryBreakdown,
  computeDataQualitySummary,
  computeDeterministicInsights,
  computeHotspots,
  computeKpiSummary,
  computeMonthlySeries,
  computeScenarioSimulation,
  filterActivitiesForPeriod,
  filterComparisonActivities,
  getReportingPeriod,
} from "@/lib/calculations";
import type { Permission } from "@/lib/security/rbac";
import type {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  AuditLogEntry,
  AuthenticatedSessionUser,
  CategoryBreakdownItem,
  DataQualitySummary,
  DeterministicInsight,
  EmissionFactorRecord,
  FactorTier,
  HotspotSummary,
  MembershipRole,
  MonthlyEmissionPoint,
  NotificationItem,
  Organization,
  OrganizationMember,
  ReductionInitiative,
  ReportingPeriod,
  ReportingPeriodId,
  ScenarioParameters,
  ScenarioSimulationResult,
  ScopeKpiSummary,
  VerificationStatus,
  WorkspaceSettings,
} from "@/types/ecotracker";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: "success" | "info" | "warning";
}

export interface ActivityMutationPayload {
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

interface WorkspaceSnapshotResponse {
  user: AuthenticatedSessionUser;
  permissions: Permission[];
  organization: Organization;
  period: ReportingPeriod;
  settings: WorkspaceSettings;
  scenarioParams: ScenarioParameters;
  periodActivities: ActivityRecord[];
  comparisonActivities: ActivityRecord[];
  kpi: ScopeKpiSummary;
  monthlySeries: MonthlyEmissionPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
  hotspots: HotspotSummary[];
  insights: DeterministicInsight[];
  dataQuality: DataQualitySummary;
  initiatives: ReductionInitiative[];
  scenarioResult: ScenarioSimulationResult;
  emissionFactors: EmissionFactorRecord[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
}

interface EcoTrackerContextValue {
  isDemoMode: boolean;
  isLoading: boolean;
  loadError: string | null;
  retryLoad: () => void;
  refreshWorkspace: () => Promise<void>;

  authUser: AuthenticatedSessionUser | null;
  permissions: Permission[];
  can: (permission: Permission) => boolean;
  logout: () => Promise<void>;

  organizations: Organization[];
  currentOrganization: Organization;
  setOrganizationId: (id: string) => Promise<void>;
  updateCurrentOrganization: (patch: Partial<Organization>) => Promise<void>;

  periodId: ReportingPeriodId;
  currentPeriod: ReportingPeriod;
  setPeriodId: (id: ReportingPeriodId) => void;

  isTransitioning: boolean;
  allActivities: ActivityRecord[];
  periodActivities: ActivityRecord[];
  comparisonActivities: ActivityRecord[];
  kpi: ScopeKpiSummary;
  monthlySeries: MonthlyEmissionPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
  hotspots: HotspotSummary[];
  insights: DeterministicInsight[];
  dataQuality: DataQualitySummary;
  emissionFactors: EmissionFactorRecord[];
  auditLogs: AuditLogEntry[];
  members: OrganizationMember[];
  loadMembers: () => Promise<void>;
  addMember: (input: {
    email: string;
    name: string;
    password?: string;
    role: MembershipRole;
  }) => Promise<void>;
  updateMemberRole: (
    membershipId: string,
    role: MembershipRole
  ) => Promise<void>;
  createEmissionFactor: (input: {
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
  }) => Promise<void>;
  updateEmissionFactor: (
    factorId: string,
    patch: { isActive?: boolean; factorValue?: number; version?: string }
  ) => Promise<void>;

  initiatives: ReductionInitiative[];
  orgInitiatives: ReductionInitiative[];
  updateInitiative: (
    id: string,
    patch: Partial<ReductionInitiative>
  ) => Promise<void>;
  addInitiative: (init: Omit<ReductionInitiative, "id">) => Promise<void>;

  scenarioParams: ScenarioParameters;
  updateScenarioParams: (patch: Partial<ScenarioParameters>) => Promise<void>;
  resetScenarioParams: () => Promise<void>;
  scenarioResult: ScenarioSimulationResult;

  addActivity: (record: ActivityMutationPayload) => Promise<void>;
  updateActivity: (
    id: string,
    patch: Partial<ActivityMutationPayload>
  ) => Promise<void>;
  deleteActivity: (id: string) => Promise<void>;
  verifyActivity: (
    id: string,
    verificationStatus: VerificationStatus,
    verificationNotes?: string | null
  ) => Promise<void>;

  isActivityModalOpen: boolean;
  editingActivity: ActivityRecord | null;
  openAddActivityModal: (preselectedCategory?: ActivityRecord["category"]) => void;
  openEditActivityModal: (activity: ActivityRecord) => void;
  closeActivityModal: () => void;
  preselectedCategory: ActivityRecord["category"] | null;

  inspectingActivity: ActivityRecord | null;
  openCalculationModal: (activity: ActivityRecord) => void;
  closeCalculationModal: () => void;

  isGuidedDemoOpen: boolean;
  guidedDemoStep: number;
  startGuidedDemo: () => void;
  setGuidedDemoStep: (step: number) => void;
  exitGuidedDemo: () => void;

  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  settings: WorkspaceSettings;
  updateSettings: (patch: Partial<WorkspaceSettings>) => Promise<void>;

  resetDemoWorkspace: () => void;
  toast: ToastMessage | null;
  showToast: (
    title: string,
    description?: string,
    tone?: ToastMessage["tone"]
  ) => void;
  dismissToast: () => void;
}

const EcoTrackerContext = createContext<EcoTrackerContextValue | null>(null);

const UI_PREF_PERIOD_KEY = "ecotracker_ui_period_v1";

export function EcoTrackerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isLoginRoute = pathname === "/login";
  const isDemoRoute = pathname === "/demo";

  const [periodId, setPeriodIdState] =
    useState<ReportingPeriodId>("FY26_27_YTD");

  // Authenticated backend state
  const [authUser, setAuthUser] = useState<AuthenticatedSessionUser | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [organizations, setOrganizations] =
    useState<Organization[]>(DEMO_ORGANIZATIONS);
  const [organizationId, setOrgIdState] = useState<string>(
    DEMO_ORGANIZATIONS[0].id
  );
  const [periodActivities, setPeriodActivities] = useState<ActivityRecord[]>(
    []
  );
  const [comparisonActivities, setComparisonActivities] = useState<
    ActivityRecord[]
  >([]);
  const [initiatives, setInitiatives] = useState<ReductionInitiative[]>([]);
  const [scenarioParams, setScenarioParams] = useState<ScenarioParameters>(
    DEFAULT_SCENARIO_PARAMETERS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<WorkspaceSettings>(
    DEFAULT_WORKSPACE_SETTINGS
  );
  const [emissionFactors, setEmissionFactors] = useState<
    EmissionFactorRecord[]
  >([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [members, setMembers] = useState<OrganizationMember[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(!isLoginRoute && !isDemoRoute);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modal & UI state
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ActivityRecord | null>(
    null
  );
  const [preselectedCategory, setPreselectedCategory] = useState<
    ActivityRecord["category"] | null
  >(null);
  const [inspectingActivity, setInspectingActivity] =
    useState<ActivityRecord | null>(null);
  const [isGuidedDemoOpen, setIsGuidedDemoOpen] = useState(false);
  const [guidedDemoStep, setGuidedDemoStep] = useState(0);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const scenarioDebounceRef = useRef<number | null>(null);

  // Restore harmless UI period preference asynchronously after mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(UI_PREF_PERIOD_KEY);
        if (
          saved === "FY26_27_YTD" ||
          saved === "Q3_FY26_27" ||
          saved === "Q2_FY26_27" ||
          saved === "FY25_26"
        ) {
          setPeriodIdState(saved);
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const showToast = useCallback(
    (
      title: string,
      description?: string,
      tone: ToastMessage["tone"] = "success"
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, title, description, tone });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadWorkspace = useCallback(
    async (targetPeriod: ReportingPeriodId) => {
      if (isLoginRoute || isDemoRoute) {
        setIsLoading(false);
        return;
      }

      setLoadError(null);
      setIsLoading(true);
      try {
        const data = await apiRequest<WorkspaceSnapshotResponse>(
          `/api/workspace?periodId=${encodeURIComponent(targetPeriod)}`
        );
        setAuthUser(data.user);
        setPermissions(data.permissions);
        setOrganizations(
          data.user.organizations.map((o) =>
            o.id === data.organization.id
              ? data.organization
              : {
                  ...DEMO_ORGANIZATIONS[0],
                  id: o.id,
                  name: o.name,
                  isDemo: o.isDemo,
                  userRole: o.role,
                }
          )
        );
        setOrgIdState(data.organization.id);
        setPeriodActivities(data.periodActivities);
        setComparisonActivities(data.comparisonActivities);
        setInitiatives(data.initiatives);
        setScenarioParams(data.scenarioParams);
        setNotifications(data.notifications);
        setSettings(data.settings);
        setEmissionFactors(data.emissionFactors);
        setAuditLogs(data.auditLogs);
      } catch (err) {
        if (err instanceof ClientApiError && err.status === 401) {
          setAuthUser(null);
          setPermissions([]);
          const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
          router.replace(`/login${next}`);
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load organization workspace.";
        setLoadError(message);
      } finally {
        setIsLoading(false);
        setIsTransitioning(false);
      }
    },
    [isDemoRoute, isLoginRoute, pathname, router]
  );

  useEffect(() => {
    if (isDemoRoute || isLoginRoute) return;
    const timer = window.setTimeout(() => {
      void loadWorkspace(periodId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isDemoRoute, isLoginRoute, loadWorkspace, periodId]);

  const refreshWorkspace = useCallback(async () => {
    await loadWorkspace(periodId);
  }, [loadWorkspace, periodId]);

  const retryLoad = useCallback(() => {
    void loadWorkspace(periodId);
  }, [loadWorkspace, periodId]);

  const can = useCallback(
    (permission: Permission) => {
      if (isDemoRoute) return false;
      return permissions.includes(permission);
    },
    [isDemoRoute, permissions]
  );

  const blockDemoMutation = useCallback(
    (actionName: string) => {
      showToast(
        "Read-only Demo Sandbox",
        `${actionName} requires signing in to an authenticated organization workspace.`,
        "warning"
      );
    },
    [showToast]
  );

  const setOrganizationId = useCallback(
    async (id: string) => {
      if (id === organizationId) return;
      if (isDemoRoute) {
        setIsTransitioning(true);
        setOrgIdState(id);
        const target = DEMO_ORGANIZATIONS.find((o) => o.id === id);
        if (target) showToast("Switched demo organization", target.name, "info");
        window.setTimeout(() => setIsTransitioning(false), 180);
        return;
      }

      setIsTransitioning(true);
      try {
        const res = await apiRequest<{
          activeOrganizationId: string;
          organization: { id: string; name: string };
        }>("/api/auth/switch-organization", {
          method: "POST",
          body: JSON.stringify({ organizationId: id }),
        });
        setOrgIdState(res.activeOrganizationId);
        await loadWorkspace(periodId);
        showToast("Switched organization", res.organization.name, "info");
      } catch (err) {
        setIsTransitioning(false);
        showToast(
          "Organization switch failed",
          err instanceof Error ? err.message : "Unauthorized organization.",
          "warning"
        );
      }
    },
    [isDemoRoute, loadWorkspace, organizationId, periodId, showToast]
  );

  const setPeriodId = useCallback(
    (id: ReportingPeriodId) => {
      if (id === periodId) return;
      try {
        window.localStorage.setItem(UI_PREF_PERIOD_KEY, id);
      } catch {
        // ignore
      }
      setIsTransitioning(true);
      setPeriodIdState(id);
      const p = getReportingPeriod(id);
      showToast("Reporting period updated", p.label, "info");
      if (isDemoRoute) {
        window.setTimeout(() => setIsTransitioning(false), 180);
      }
    },
    [isDemoRoute, periodId, showToast]
  );

  const updateCurrentOrganization = useCallback(
    async (patch: Partial<Organization>) => {
      if (isDemoRoute) {
        blockDemoMutation("Updating organization profile");
        return;
      }
      try {
        await apiRequest<{ organization: Organization }>("/api/organizations", {
          method: "PATCH",
          body: JSON.stringify({
            name: patch.name,
            plantLocation: patch.plantLocation,
            state: patch.state,
            sector: patch.sector,
            annualRevenueCr: patch.annualRevenueCr,
            productionTonnesPerMonth: patch.productionTonnesPerMonth,
            employees: patch.employees,
            gridRegion: patch.gridRegion,
            baselineAnnualTco2e: patch.baselineAnnualTco2e,
          }),
        });
        await loadWorkspace(periodId);
        showToast("Organization profile saved");
      } catch (err) {
        showToast(
          "Failed to update organization",
          err instanceof Error ? err.message : "Request rejected.",
          "warning"
        );
      }
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const addActivity = useCallback(
    async (record: ActivityMutationPayload) => {
      if (isDemoRoute) {
        blockDemoMutation("Adding activity records");
        return;
      }
      const res = await apiRequest<{ activity: ActivityRecord }>(
        "/api/activities",
        {
          method: "POST",
          body: JSON.stringify(record),
        }
      );
      await loadWorkspace(periodId);
      showToast(
        "Activity record saved",
        `${res.activity.name} — ${(res.activity.co2eKg / 1000).toFixed(2)} tCO2e`
      );
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const updateActivity = useCallback(
    async (id: string, patch: Partial<ActivityMutationPayload>) => {
      if (isDemoRoute) {
        blockDemoMutation("Editing activity records");
        return;
      }
      await apiRequest<{ activity: ActivityRecord }>(
        `/api/activities/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(patch),
        }
      );
      await loadWorkspace(periodId);
      showToast("Activity record updated");
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const deleteActivity = useCallback(
    async (id: string) => {
      if (isDemoRoute) {
        blockDemoMutation("Deleting activity records");
        return;
      }
      try {
        await apiRequest<{ deleted: boolean }>(
          `/api/activities/${encodeURIComponent(id)}`,
          { method: "DELETE" }
        );
        await loadWorkspace(periodId);
        showToast("Activity record deleted", undefined, "warning");
      } catch (err) {
        showToast(
          "Delete failed",
          err instanceof Error ? err.message : "Permission denied.",
          "warning"
        );
      }
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const verifyActivity = useCallback(
    async (
      id: string,
      verificationStatus: VerificationStatus,
      verificationNotes?: string | null
    ) => {
      if (isDemoRoute) {
        blockDemoMutation("Verifying activity records");
        return;
      }
      try {
        await apiRequest<{ activity: ActivityRecord }>(
          `/api/activities/${encodeURIComponent(id)}/verify`,
          {
            method: "POST",
            body: JSON.stringify({
              verificationStatus,
              verificationNotes: verificationNotes ?? null,
            }),
          }
        );
        await loadWorkspace(periodId);
        showToast("Verification updated", `Status set to ${verificationStatus}`);
      } catch (err) {
        showToast(
          "Verification failed",
          err instanceof Error ? err.message : "Permission denied.",
          "warning"
        );
      }
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const updateInitiative = useCallback(
    async (id: string, patch: Partial<ReductionInitiative>) => {
      if (isDemoRoute) {
        blockDemoMutation("Updating reduction initiatives");
        return;
      }
      try {
        await apiRequest<{ initiative: ReductionInitiative }>(
          `/api/initiatives/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            body: JSON.stringify({
              title: patch.title,
              status: patch.status,
              adoptionPct: patch.adoptionPct,
              maxAnnualAbatementTco2e: patch.maxAnnualAbatementTco2e,
              owner: patch.owner,
              timeline: patch.timeline,
              description: patch.description,
            }),
          }
        );
        await loadWorkspace(periodId);
      } catch (err) {
        showToast(
          "Update failed",
          err instanceof Error ? err.message : "Unable to update initiative.",
          "warning"
        );
      }
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const addInitiative = useCallback(
    async (init: Omit<ReductionInitiative, "id">) => {
      if (isDemoRoute) {
        blockDemoMutation("Creating reduction initiatives");
        return;
      }
      try {
        await apiRequest<{ initiative: ReductionInitiative }>(
          "/api/initiatives",
          {
            method: "POST",
            body: JSON.stringify({
              title: init.title,
              category: init.category,
              targetScope: init.targetScope,
              status: init.status,
              adoptionPct: init.adoptionPct,
              maxAnnualAbatementTco2e: init.maxAnnualAbatementTco2e,
              owner: init.owner,
              timeline: init.timeline,
              description: init.description,
            }),
          }
        );
        await loadWorkspace(periodId);
        showToast("Reduction initiative created", init.title);
      } catch (err) {
        showToast(
          "Create failed",
          err instanceof Error ? err.message : "Permission denied.",
          "warning"
        );
      }
    },
    [blockDemoMutation, isDemoRoute, loadWorkspace, periodId, showToast]
  );

  const updateScenarioParams = useCallback(
    async (patch: Partial<ScenarioParameters>) => {
      const next = { ...scenarioParams, ...patch };
      setScenarioParams(next);

      if (isDemoRoute) return;
      if (!permissions.includes("scenario:manage")) return;

      if (scenarioDebounceRef.current) {
        window.clearTimeout(scenarioDebounceRef.current);
      }
      scenarioDebounceRef.current = window.setTimeout(() => {
        void apiRequest("/api/scenarios", {
          method: "PATCH",
          body: JSON.stringify(patch),
        }).catch((err) => {
          showToast(
            "Scenario save failed",
            err instanceof Error ? err.message : "Unable to persist scenario.",
            "warning"
          );
        });
      }, 350);
    },
    [isDemoRoute, permissions, scenarioParams, showToast]
  );

  const resetScenarioParams = useCallback(async () => {
    setScenarioParams(DEFAULT_SCENARIO_PARAMETERS);
    if (!isDemoRoute && permissions.includes("scenario:manage")) {
      try {
        await apiRequest("/api/scenarios", {
          method: "PATCH",
          body: JSON.stringify(DEFAULT_SCENARIO_PARAMETERS),
        });
      } catch (err) {
        showToast(
          "Scenario reset failed",
          err instanceof Error ? err.message : "Unable to reset scenario.",
          "warning"
        );
        return;
      }
    }
    showToast("Scenario sliders reset", undefined, "info");
  }, [isDemoRoute, permissions, showToast]);

  const updateSettings = useCallback(
    async (patch: Partial<WorkspaceSettings>) => {
      if (isDemoRoute) {
        setSettings((prev) => ({ ...prev, ...patch }));
        showToast("Demo threshold updated in view only", undefined, "info");
        return;
      }
      try {
        const res = await apiRequest<{ settings: WorkspaceSettings }>(
          "/api/settings",
          {
            method: "PATCH",
            body: JSON.stringify({
              alertThresholdPct: patch.alertThresholdPct,
              intensityTargetPerTonne: patch.intensityTargetPerTonne,
              defaultUnitSystem: patch.defaultUnitSystem,
              notifyWeeklyDigest: patch.notifyWeeklyDigest,
              notifySpikeAlerts: patch.notifySpikeAlerts,
            }),
          }
        );
        setSettings(res.settings);
        showToast("Settings saved");
      } catch (err) {
        showToast(
          "Settings update failed",
          err instanceof Error ? err.message : "Permission denied.",
          "warning"
        );
      }
    },
    [isDemoRoute, showToast]
  );

  const loadMembers = useCallback(async () => {
    if (isDemoRoute || !permissions.includes("members:read")) return;
    try {
      const data = await apiRequest<{ members: OrganizationMember[] }>(
        "/api/members"
      );
      setMembers(data.members);
    } catch {
      // ignore if user lacks permission
    }
  }, [isDemoRoute, permissions]);

  const addMember = useCallback(
    async (input: {
      email: string;
      name: string;
      password?: string;
      role: MembershipRole;
    }) => {
      const data = await apiRequest<{ member: OrganizationMember }>(
        "/api/members",
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      );
      setMembers((prev) => {
        const exists = prev.some((m) => m.id === data.member.id);
        return exists
          ? prev.map((m) => (m.id === data.member.id ? data.member : m))
          : [...prev, data.member];
      });
      await loadWorkspace(periodId);
      showToast("Member added", `${data.member.email} (${data.member.role})`);
    },
    [loadWorkspace, periodId, showToast]
  );

  const updateMemberRole = useCallback(
    async (membershipId: string, role: MembershipRole) => {
      const data = await apiRequest<{ member: OrganizationMember }>(
        `/api/members/${encodeURIComponent(membershipId)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ role }),
        }
      );
      setMembers((prev) =>
        prev.map((m) => (m.id === data.member.id ? data.member : m))
      );
      await loadWorkspace(periodId);
      showToast("Role updated", `${data.member.name} → ${data.member.role}`);
    },
    [loadWorkspace, periodId, showToast]
  );

  const createEmissionFactor = useCallback(
    async (input: {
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
    }) => {
      await apiRequest<{ factor: EmissionFactorRecord }>(
        "/api/emission-factors",
        {
          method: "POST",
          body: JSON.stringify(input),
        }
      );
      await loadWorkspace(periodId);
      showToast("Emission factor added", input.name);
    },
    [loadWorkspace, periodId, showToast]
  );

  const updateEmissionFactor = useCallback(
    async (
      factorId: string,
      patch: { isActive?: boolean; factorValue?: number; version?: string }
    ) => {
      await apiRequest<{ factor: EmissionFactorRecord }>(
        `/api/emission-factors/${encodeURIComponent(factorId)}`,
        {
          method: "PATCH",
          body: JSON.stringify(patch),
        }
      );
      await loadWorkspace(periodId);
      showToast("Emission factor updated");
    },
    [loadWorkspace, periodId, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // proceed to clear client state anyway
    }
    setAuthUser(null);
    setPermissions([]);
    setPeriodActivities([]);
    setComparisonActivities([]);
    router.replace("/login");
  }, [router]);

  const openAddActivityModal = useCallback(
    (category?: ActivityRecord["category"]) => {
      if (isDemoRoute) {
        blockDemoMutation("Adding activity records");
        return;
      }
      setEditingActivity(null);
      setPreselectedCategory(category ?? null);
      setIsActivityModalOpen(true);
    },
    [blockDemoMutation, isDemoRoute]
  );

  const openEditActivityModal = useCallback(
    (activity: ActivityRecord) => {
      if (isDemoRoute) {
        blockDemoMutation("Editing activity records");
        return;
      }
      setPreselectedCategory(null);
      setEditingActivity(activity);
      setIsActivityModalOpen(true);
    },
    [blockDemoMutation, isDemoRoute]
  );

  const closeActivityModal = useCallback(() => {
    setIsActivityModalOpen(false);
    setEditingActivity(null);
    setPreselectedCategory(null);
  }, []);

  const openCalculationModal = useCallback((activity: ActivityRecord) => {
    setInspectingActivity(activity);
  }, []);

  const closeCalculationModal = useCallback(() => {
    setInspectingActivity(null);
  }, []);

  const startGuidedDemo = useCallback(() => {
    setGuidedDemoStep(0);
    setIsGuidedDemoOpen(true);
  }, []);

  const exitGuidedDemo = useCallback(() => {
    setIsGuidedDemoOpen(false);
  }, []);

  const markNotificationRead = useCallback(
    async (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      if (!isDemoRoute) {
        await apiRequest("/api/notifications/read", {
          method: "POST",
          body: JSON.stringify({ id }),
        }).catch(() => {});
      }
    },
    [isDemoRoute]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!isDemoRoute) {
      await apiRequest("/api/notifications/read", {
        method: "POST",
        body: JSON.stringify({ all: true }),
      }).catch(() => {});
    }
  }, [isDemoRoute]);

  const resetDemoWorkspace = useCallback(() => {
    if (isDemoRoute) {
      setOrgIdState(DEMO_ORGANIZATIONS[0].id);
      setPeriodIdState("FY26_27_YTD");
      setScenarioParams(DEFAULT_SCENARIO_PARAMETERS);
      setSettings(DEFAULT_WORKSPACE_SETTINGS);
      showToast("Demo sandbox reset", "Sample views restored.", "info");
    } else {
      void refreshWorkspace();
    }
  }, [isDemoRoute, refreshWorkspace, showToast]);

  const effectiveOrganizations = useMemo(
    () => (isDemoRoute ? DEMO_ORGANIZATIONS : organizations),
    [isDemoRoute, organizations]
  );

  const effectiveInitiatives = useMemo(
    () => (isDemoRoute ? INITIAL_REDUCTION_INITIATIVES : initiatives),
    [initiatives, isDemoRoute]
  );

  const effectiveNotifications = useMemo(
    () => (isDemoRoute ? INITIAL_NOTIFICATIONS : notifications),
    [isDemoRoute, notifications]
  );

  const currentOrganization = useMemo(
    () =>
      effectiveOrganizations.find((o) => o.id === organizationId) ??
      effectiveOrganizations[0],
    [effectiveOrganizations, organizationId]
  );

  const currentPeriod = useMemo(
    () => getReportingPeriod(periodId),
    [periodId]
  );

  // In /demo route, derive synthetic datasets deterministically; in authenticated routes, use DB-backed state
  const effectivePeriodActivities = useMemo(() => {
    if (isDemoRoute) {
      return filterActivitiesForPeriod(
        INITIAL_DEMO_ACTIVITIES,
        currentOrganization.id,
        periodId
      );
    }
    return periodActivities;
  }, [currentOrganization.id, isDemoRoute, periodActivities, periodId]);

  const effectiveComparisonActivities = useMemo(() => {
    if (isDemoRoute) {
      return filterComparisonActivities(
        INITIAL_DEMO_ACTIVITIES,
        currentOrganization.id,
        periodId
      );
    }
    return comparisonActivities;
  }, [comparisonActivities, currentOrganization.id, isDemoRoute, periodId]);

  const kpi = useMemo(
    () =>
      computeKpiSummary(
        effectivePeriodActivities,
        effectiveComparisonActivities,
        currentOrganization,
        currentPeriod
      ),
    [
      effectivePeriodActivities,
      effectiveComparisonActivities,
      currentOrganization,
      currentPeriod,
    ]
  );

  const monthlySeries = useMemo(
    () =>
      computeMonthlySeries(
        effectivePeriodActivities,
        effectiveComparisonActivities,
        currentPeriod
      ),
    [effectivePeriodActivities, effectiveComparisonActivities, currentPeriod]
  );

  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(effectivePeriodActivities),
    [effectivePeriodActivities]
  );

  const hotspots = useMemo(
    () =>
      computeHotspots(
        effectivePeriodActivities,
        effectiveComparisonActivities
      ),
    [effectivePeriodActivities, effectiveComparisonActivities]
  );

  const insights = useMemo(
    () =>
      computeDeterministicInsights(
        effectivePeriodActivities,
        effectiveComparisonActivities,
        kpi,
        categoryBreakdown,
        currentOrganization,
        settings.alertThresholdPct
      ),
    [
      effectivePeriodActivities,
      effectiveComparisonActivities,
      kpi,
      categoryBreakdown,
      currentOrganization,
      settings.alertThresholdPct,
    ]
  );

  const dataQuality = useMemo(
    () =>
      computeDataQualitySummary(
        effectivePeriodActivities,
        effectiveComparisonActivities
      ),
    [effectivePeriodActivities, effectiveComparisonActivities]
  );

  const orgInitiatives = useMemo(
    () =>
      effectiveInitiatives.filter(
        (i) => i.organizationId === currentOrganization.id
      ),
    [effectiveInitiatives, currentOrganization.id]
  );

  const scenarioResult = useMemo(
    () =>
      computeScenarioSimulation(effectivePeriodActivities, scenarioParams),
    [effectivePeriodActivities, scenarioParams]
  );

  const unreadCount = useMemo(
    () => effectiveNotifications.filter((n) => !n.read).length,
    [effectiveNotifications]
  );

  const value: EcoTrackerContextValue = {
    isDemoMode: isDemoRoute,
    isLoading: isDemoRoute || isLoginRoute ? false : isLoading,
    loadError: isDemoRoute || isLoginRoute ? null : loadError,
    retryLoad,
    refreshWorkspace,
    authUser: isDemoRoute ? null : authUser,
    permissions: isDemoRoute ? [] : permissions,
    can,
    logout,
    organizations: effectiveOrganizations,
    currentOrganization,
    setOrganizationId,
    updateCurrentOrganization,
    periodId,
    currentPeriod,
    setPeriodId,
    isTransitioning: isTransitioning || (!isDemoRoute && !isLoginRoute && isLoading),
    allActivities: effectivePeriodActivities,
    periodActivities: effectivePeriodActivities,
    comparisonActivities: effectiveComparisonActivities,
    kpi,
    monthlySeries,
    categoryBreakdown,
    hotspots,
    insights,
    dataQuality,
    emissionFactors,
    auditLogs,
    members,
    loadMembers,
    addMember,
    updateMemberRole,
    createEmissionFactor,
    updateEmissionFactor,
    initiatives: effectiveInitiatives,
    orgInitiatives,
    updateInitiative,
    addInitiative,
    scenarioParams,
    updateScenarioParams,
    resetScenarioParams,
    scenarioResult,
    addActivity,
    updateActivity,
    deleteActivity,
    verifyActivity,
    isActivityModalOpen,
    editingActivity,
    openAddActivityModal,
    openEditActivityModal,
    closeActivityModal,
    preselectedCategory,
    inspectingActivity,
    openCalculationModal,
    closeCalculationModal,
    isGuidedDemoOpen,
    guidedDemoStep,
    startGuidedDemo,
    setGuidedDemoStep,
    exitGuidedDemo,
    notifications: effectiveNotifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    updateSettings,
    resetDemoWorkspace,
    toast,
    showToast,
    dismissToast,
  };

  return (
    <EcoTrackerContext.Provider value={value}>
      {children}
    </EcoTrackerContext.Provider>
  );
}

export function useEcoTracker(): EcoTrackerContextValue {
  const ctx = useContext(EcoTrackerContext);
  if (!ctx) {
    throw new Error("useEcoTracker must be used within EcoTrackerProvider");
  }
  return ctx;
}
