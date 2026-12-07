"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_SCENARIO_PARAMETERS,
  DEFAULT_WORKSPACE_SETTINGS,
  DEMO_ORGANIZATIONS,
  INITIAL_DEMO_ACTIVITIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_REDUCTION_INITIATIVES,
} from "@/data/demoData";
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
import {
  ActivityRecord,
  CategoryBreakdownItem,
  DataQualitySummary,
  DeterministicInsight,
  HotspotSummary,
  MonthlyEmissionPoint,
  NotificationItem,
  Organization,
  ReductionInitiative,
  ReportingPeriod,
  ReportingPeriodId,
  ScenarioParameters,
  ScenarioSimulationResult,
  ScopeKpiSummary,
  WorkspaceSettings,
} from "@/types/ecotracker";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: "success" | "info" | "warning";
}

interface EcoTrackerContextValue {
  organizations: Organization[];
  currentOrganization: Organization;
  setOrganizationId: (id: string) => void;
  updateCurrentOrganization: (patch: Partial<Organization>) => void;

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

  initiatives: ReductionInitiative[];
  orgInitiatives: ReductionInitiative[];
  updateInitiative: (
    id: string,
    patch: Partial<ReductionInitiative>
  ) => void;
  addInitiative: (init: Omit<ReductionInitiative, "id">) => void;

  scenarioParams: ScenarioParameters;
  updateScenarioParams: (patch: Partial<ScenarioParameters>) => void;
  resetScenarioParams: () => void;
  scenarioResult: ScenarioSimulationResult;

  addActivity: (record: Omit<ActivityRecord, "id" | "audit">) => void;
  updateActivity: (id: string, patch: Partial<ActivityRecord>) => void;
  deleteActivity: (id: string) => void;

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
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  settings: WorkspaceSettings;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;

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

const STORAGE_KEY = "ecotracker_demo_state_v2";

export function EcoTrackerProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [organizations, setOrganizations] =
    useState<Organization[]>(DEMO_ORGANIZATIONS);
  const [organizationId, setOrgIdState] = useState<string>(
    DEMO_ORGANIZATIONS[0].id
  );
  const [periodId, setPeriodIdState] =
    useState<ReportingPeriodId>("FY26_27_YTD");
  const [allActivities, setAllActivities] = useState<ActivityRecord[]>(
    INITIAL_DEMO_ACTIVITIES
  );
  const [initiatives, setInitiatives] = useState<ReductionInitiative[]>(
    INITIAL_REDUCTION_INITIATIVES
  );
  const [scenarioParams, setScenarioParams] = useState<ScenarioParameters>(
    DEFAULT_SCENARIO_PARAMETERS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [settings, setSettings] = useState<WorkspaceSettings>(
    DEFAULT_WORKSPACE_SETTINGS
  );

  const [isTransitioning, setIsTransitioning] = useState(false);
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
  const [hydrated, setHydrated] = useState(false);

  // Restore saved demo state from localStorage after mount asynchronously
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<{
            organizationId: string;
            periodId: ReportingPeriodId;
            activities: ActivityRecord[];
            initiatives: ReductionInitiative[];
            scenarioParams: ScenarioParameters;
            settings: WorkspaceSettings;
            organizations: Organization[];
          }>;
          if (parsed.organizations?.length)
            setOrganizations(parsed.organizations);
          if (parsed.organizationId) setOrgIdState(parsed.organizationId);
          if (parsed.periodId) setPeriodIdState(parsed.periodId);
          if (parsed.activities?.length) setAllActivities(parsed.activities);
          if (parsed.initiatives?.length) setInitiatives(parsed.initiatives);
          if (parsed.scenarioParams) setScenarioParams(parsed.scenarioParams);
          if (parsed.settings) setSettings(parsed.settings);
        }
      } catch {
        // Ignore malformed storage and retain defaults
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          organizationId,
          periodId,
          activities: allActivities,
          initiatives,
          scenarioParams,
          settings,
          organizations,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    hydrated,
    organizationId,
    periodId,
    allActivities,
    initiatives,
    scenarioParams,
    settings,
    organizations,
  ]);

  const showToast = useCallback(
    (
      title: string,
      description?: string,
      tone: ToastMessage["tone"] = "success"
    ) => {
      const id = `${Date.now()}`;
      setToast({ id, title, description, tone });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const triggerBriefTransition = useCallback(() => {
    setIsTransitioning(true);
    window.setTimeout(() => setIsTransitioning(false), 220);
  }, []);

  const setOrganizationId = useCallback(
    (id: string) => {
      if (id === organizationId) return;
      triggerBriefTransition();
      setOrgIdState(id);
      const target = organizations.find((o) => o.id === id);
      if (target) {
        showToast("Switched organization", target.name, "info");
      }
    },
    [organizationId, organizations, showToast, triggerBriefTransition]
  );

  const setPeriodId = useCallback(
    (id: ReportingPeriodId) => {
      if (id === periodId) return;
      triggerBriefTransition();
      setPeriodIdState(id);
      const p = getReportingPeriod(id);
      showToast("Reporting period updated", p.label, "info");
    },
    [periodId, showToast, triggerBriefTransition]
  );

  const updateCurrentOrganization = useCallback(
    (patch: Partial<Organization>) => {
      setOrganizations((prev) =>
        prev.map((org) =>
          org.id === organizationId ? { ...org, ...patch } : org
        )
      );
      showToast("Organization profile saved");
    },
    [organizationId, showToast]
  );

  const addActivity = useCallback(
    (record: Omit<ActivityRecord, "id" | "audit">) => {
      const todayIso = new Date().toISOString().slice(0, 10);
      const newItem: ActivityRecord = {
        ...record,
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        audit: {
          createdAt: todayIso,
          updatedAt: todayIso,
          lastAction: "Created",
          responsibleUser: settings.auditorName,
        },
      };
      setAllActivities((prev) =>
        [newItem, ...prev].sort((a, b) => b.date.localeCompare(a.date))
      );
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Logged ${record.category} record`,
          description: `${record.name} (${(record.co2eKg / 1000).toFixed(2)} tCO2e) added to ${record.scope}.`,
          timestamp: "Just now",
          severity: "success",
          read: false,
          href: "/activities",
        },
        ...prev,
      ]);
      showToast(
        "Activity record added",
        `${record.name} — ${(record.co2eKg / 1000).toFixed(2)} tCO2e`
      );
    },
    [settings.auditorName, showToast]
  );

  const updateActivity = useCallback(
    (id: string, patch: Partial<ActivityRecord>) => {
      const todayIso = new Date().toISOString().slice(0, 10);
      setAllActivities((prev) =>
        prev
          .map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...patch,
                  audit: {
                    ...item.audit,
                    updatedAt: todayIso,
                    lastAction: "Updated" as const,
                    responsibleUser: settings.auditorName,
                  },
                }
              : item
          )
          .sort((a, b) => b.date.localeCompare(a.date))
      );
      showToast("Activity record updated");
    },
    [settings.auditorName, showToast]
  );

  const deleteActivity = useCallback(
    (id: string) => {
      setAllActivities((prev) => prev.filter((item) => item.id !== id));
      showToast("Activity record deleted", undefined, "warning");
    },
    [showToast]
  );

  const updateInitiative = useCallback(
    (id: string, patch: Partial<ReductionInitiative>) => {
      setInitiatives((prev) =>
        prev.map((init) => (init.id === id ? { ...init, ...patch } : init))
      );
    },
    []
  );

  const addInitiative = useCallback(
    (init: Omit<ReductionInitiative, "id">) => {
      const created: ReductionInitiative = {
        ...init,
        id: `init-${Date.now()}`,
      };
      setInitiatives((prev) => [created, ...prev]);
      showToast("Reduction initiative created", init.title);
    },
    [showToast]
  );

  const updateScenarioParams = useCallback(
    (patch: Partial<ScenarioParameters>) => {
      setScenarioParams((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const resetScenarioParams = useCallback(() => {
    setScenarioParams(DEFAULT_SCENARIO_PARAMETERS);
    showToast("Scenario sliders reset", undefined, "info");
  }, [showToast]);

  const openAddActivityModal = useCallback(
    (category?: ActivityRecord["category"]) => {
      setEditingActivity(null);
      setPreselectedCategory(category ?? null);
      setIsActivityModalOpen(true);
    },
    []
  );

  const openEditActivityModal = useCallback((activity: ActivityRecord) => {
    setPreselectedCategory(null);
    setEditingActivity(activity);
    setIsActivityModalOpen(true);
  }, []);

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

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<WorkspaceSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      showToast("Settings updated");
    },
    [showToast]
  );

  const resetDemoWorkspace = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setOrganizations(DEMO_ORGANIZATIONS);
    setOrgIdState(DEMO_ORGANIZATIONS[0].id);
    setPeriodIdState("FY26_27_YTD");
    setAllActivities(INITIAL_DEMO_ACTIVITIES);
    setInitiatives(INITIAL_REDUCTION_INITIATIVES);
    setScenarioParams(DEFAULT_SCENARIO_PARAMETERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(DEFAULT_WORKSPACE_SETTINGS);
    showToast(
      "Demo workspace restored",
      "All sample records reset to defaults.",
      "info"
    );
  }, [showToast]);

  const currentOrganization = useMemo(
    () =>
      organizations.find((o) => o.id === organizationId) ?? organizations[0],
    [organizations, organizationId]
  );

  const currentPeriod = useMemo(
    () => getReportingPeriod(periodId),
    [periodId]
  );

  const periodActivities = useMemo(
    () =>
      filterActivitiesForPeriod(
        allActivities,
        currentOrganization.id,
        periodId
      ),
    [allActivities, currentOrganization.id, periodId]
  );

  const comparisonActivities = useMemo(
    () =>
      filterComparisonActivities(
        allActivities,
        currentOrganization.id,
        periodId
      ),
    [allActivities, currentOrganization.id, periodId]
  );

  const kpi = useMemo(
    () =>
      computeKpiSummary(
        periodActivities,
        comparisonActivities,
        currentOrganization,
        currentPeriod
      ),
    [periodActivities, comparisonActivities, currentOrganization, currentPeriod]
  );

  const monthlySeries = useMemo(
    () =>
      computeMonthlySeries(
        periodActivities,
        comparisonActivities,
        currentPeriod
      ),
    [periodActivities, comparisonActivities, currentPeriod]
  );

  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(periodActivities),
    [periodActivities]
  );

  const hotspots = useMemo(
    () => computeHotspots(periodActivities, comparisonActivities),
    [periodActivities, comparisonActivities]
  );

  const insights = useMemo(
    () =>
      computeDeterministicInsights(
        periodActivities,
        comparisonActivities,
        kpi,
        categoryBreakdown,
        currentOrganization,
        settings.alertThresholdPct
      ),
    [
      periodActivities,
      comparisonActivities,
      kpi,
      categoryBreakdown,
      currentOrganization,
      settings.alertThresholdPct,
    ]
  );

  const dataQuality = useMemo(
    () => computeDataQualitySummary(periodActivities),
    [periodActivities]
  );

  const orgInitiatives = useMemo(
    () =>
      initiatives.filter((i) => i.organizationId === currentOrganization.id),
    [initiatives, currentOrganization.id]
  );

  const scenarioResult = useMemo(
    () => computeScenarioSimulation(periodActivities, scenarioParams),
    [periodActivities, scenarioParams]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value: EcoTrackerContextValue = {
    organizations,
    currentOrganization,
    setOrganizationId,
    updateCurrentOrganization,
    periodId,
    currentPeriod,
    setPeriodId,
    isTransitioning,
    allActivities,
    periodActivities,
    comparisonActivities,
    kpi,
    monthlySeries,
    categoryBreakdown,
    hotspots,
    insights,
    dataQuality,
    initiatives,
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
    notifications,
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
