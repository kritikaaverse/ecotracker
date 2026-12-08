"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowUpDown,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Filter,
  History,
  Plus,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";
import { CATEGORY_CONFIGS } from "@/data/demoData";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { RecentActivitiesTable } from "@/components/dashboard/RecentActivitiesTable";
import {
  Card,
  DemoBanner,
  EmptyState,
  SkeletonBlock,
  VerificationBadge,
  cn,
} from "@/components/ui/Primitives";
import { buildActivitiesCsv, formatNumberIN } from "@/lib/calculations";
import type {
  ActivityCategory,
  EmissionScope,
  VerificationStatus,
} from "@/types/ecotracker";

type SortKey = "date-desc" | "date-asc" | "co2e-desc" | "qty-desc";
type ActivitiesTab = "ledger" | "quality";

function ActivitiesList({
  initialCat,
}: {
  initialCat: ActivityCategory | null;
}) {
  const searchParams = useSearchParams();
  const initialTab: ActivitiesTab =
    searchParams.get("tab") === "quality" ? "quality" : "ledger";

  const {
    isDemoMode,
    can,
    periodActivities,
    dataQuality,
    auditLogs,
    currentOrganization,
    currentPeriod,
    openAddActivityModal,
    openEditActivityModal,
    openCalculationModal,
    showToast,
  } = useEcoTracker();

  const canCreate = can("activity:create");
  const canUpdate = can("activity:update");

  const [activeTab, setActiveTab] = useState<ActivitiesTab>(initialTab);
  const [query, setQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<EmissionScope | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState<
    ActivityCategory | "All"
  >(initialCat ?? "All");
  const [verificationFilter, setVerificationFilter] = useState<
    VerificationStatus | "All"
  >("All");
  const [sortBy, setSortBy] = useState<SortKey>("date-desc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = periodActivities.filter((act) => {
      if (scopeFilter !== "All" && act.scope !== scopeFilter) return false;
      if (categoryFilter !== "All" && act.category !== categoryFilter) {
        return false;
      }
      if (
        verificationFilter !== "All" &&
        act.verificationStatus !== verificationFilter
      ) {
        return false;
      }
      if (
        q &&
        !act.name.toLowerCase().includes(q) &&
        !act.category.toLowerCase().includes(q) &&
        !(act.notes ?? "").toLowerCase().includes(q) &&
        !act.factorSource.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "date-desc") return b.date.localeCompare(a.date);
      if (sortBy === "date-asc") return a.date.localeCompare(b.date);
      if (sortBy === "co2e-desc") return b.co2eKg - a.co2eKg;
      return b.quantity - a.quantity;
    });
  }, [
    periodActivities,
    query,
    scopeFilter,
    categoryFilter,
    verificationFilter,
    sortBy,
  ]);

  const filteredTotalTco2e = useMemo(
    () => filtered.reduce((acc, a) => acc + a.co2eKg, 0) / 1000,
    [filtered]
  );

  const handleExportCsv = async () => {
    if (!isDemoMode) {
      try {
        const res = await fetch(
          `/api/reports?periodId=${encodeURIComponent(currentPeriod.id)}&format=csv`,
          { credentials: "same-origin" }
        );
        if (!res.ok) {
          throw new Error(`Export failed with status ${res.status}`);
        }
        const csvText = await res.text();
        const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ecotracker-${currentOrganization.slug ?? currentOrganization.id}-${currentPeriod.id}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(
          "CSV exported (server-verified)",
          `${periodActivities.length} period rows downloaded.`
        );
        return;
      } catch (err) {
        showToast(
          "CSV export failed",
          err instanceof Error ? err.message : "Unable to export CSV.",
          "warning"
        );
        return;
      }
    }

    const csv = buildActivitiesCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ecotracker-${currentOrganization.id}-${currentPeriod.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV exported", `${filtered.length} activity rows downloaded.`);
  };

  const hasFilters =
    query !== "" ||
    scopeFilter !== "All" ||
    categoryFilter !== "All" ||
    verificationFilter !== "All";

  return (
    <div className="space-y-6">
      <DemoBanner />

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-emerald-500/20 bg-[#08120e] p-1">
          <button
            type="button"
            onClick={() => setActiveTab("ledger")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition",
              activeTab === "ledger"
                ? "bg-emerald-500/20 text-emerald-200 shadow-sm"
                : "text-emerald-100/60 hover:text-white"
            )}
          >
            Activity Ledger ({periodActivities.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("quality")}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition",
              activeTab === "quality"
                ? "bg-emerald-500/20 text-emerald-200 shadow-sm"
                : "text-emerald-100/60 hover:text-white"
            )}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Data Quality &amp; Audit Trail
            {dataQuality.issues.length > 0 && (
              <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                {dataQuality.issues.length}
              </span>
            )}
          </button>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={() =>
              openAddActivityModal(
                categoryFilter !== "All" ? categoryFilter : undefined
              )
            }
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Activity
          </button>
        )}
      </div>

      {activeTab === "ledger" ? (
        <>
          {/* Filter & Export Bar */}
          <Card className="p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-emerald-300/60" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search activity, meter, or notes..."
                    aria-label="Search activities"
                    className="h-9 w-full rounded-xl border border-emerald-500/20 bg-[#070f0c] pl-9 pr-3 text-xs text-emerald-50 placeholder:text-emerald-100/35 focus:border-emerald-400 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <Filter className="h-3.5 w-3.5 text-emerald-400" />
                  <select
                    aria-label="Filter by scope"
                    value={scopeFilter}
                    onChange={(e) =>
                      setScopeFilter(e.target.value as EmissionScope | "All")
                    }
                    className="h-9 rounded-xl border border-emerald-500/20 bg-[#070f0c] px-3 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="All">All Scopes</option>
                    <option value="Scope 1">Scope 1</option>
                    <option value="Scope 2">Scope 2</option>
                    <option value="Scope 3">Scope 3</option>
                  </select>
                </div>

                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) =>
                    setCategoryFilter(
                      e.target.value as ActivityCategory | "All"
                    )
                  }
                  className="h-9 rounded-xl border border-emerald-500/20 bg-[#070f0c] px-3 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  {CATEGORY_CONFIGS.map((c) => (
                    <option key={c.category} value={c.category}>
                      {c.category}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by verification status"
                  value={verificationFilter}
                  onChange={(e) =>
                    setVerificationFilter(
                      e.target.value as VerificationStatus | "All"
                    )
                  }
                  className="h-9 rounded-xl border border-emerald-500/20 bg-[#070f0c] px-3 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                >
                  <option value="All">All Verification States</option>
                  <option value="Verified">Verified</option>
                  <option value="Under review">Under review</option>
                  <option value="Unverified">Unverified</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <div className="flex items-center gap-1.5">
                  <ArrowUpDown className="h-3.5 w-3.5 text-emerald-400" />
                  <select
                    aria-label="Sort activities"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="h-9 rounded-xl border border-emerald-500/20 bg-[#070f0c] px-3 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="co2e-desc">Highest CO2e</option>
                    <option value="qty-desc">Highest Quantity</option>
                  </select>
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setScopeFilter("All");
                      setCategoryFilter("All");
                      setVerificationFilter("All");
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-xl border border-emerald-500/20 px-3 text-xs text-emerald-200 hover:bg-emerald-500/10"
                  >
                    <X className="h-3.5 w-3.5" />
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-xl border border-emerald-500/20 bg-[#070f0c] px-3 py-2 font-mono text-xs tabular-nums text-emerald-200">
                  {filtered.length} rows &middot;{" "}
                  {formatNumberIN(filteredTotalTco2e, 1)} tCO2e
                </span>
                <button
                  type="button"
                  onClick={() => void handleExportCsv()}
                  disabled={filtered.length === 0}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0b1712] px-3.5 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/50 hover:text-white disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5 text-emerald-400" />
                  Export CSV
                </button>
              </div>
            </div>
          </Card>

          <RecentActivitiesTable
            activities={filtered}
            title="Activity Ledger"
            subtitle={`${currentOrganization.name} · ${currentPeriod.label} — View calculations, verification status, edit, or delete`}
            showActions
          />
        </>
      ) : (
        <div className="space-y-6">
          {/* Data Quality Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card className="p-4">
              <p className="text-[11px] text-emerald-100/60">
                Verification Breakdown
              </p>
              <p className="mt-1.5 font-mono text-lg font-semibold tabular-nums text-white">
                {dataQuality.verifiedCount}{" "}
                <span className="text-xs font-normal text-emerald-300">
                  verified
                </span>
              </p>
              <p className="mt-1 text-[11px] text-amber-300/85">
                {dataQuality.underReviewCount} review &middot;{" "}
                {dataQuality.unverifiedCount} unverified
              </p>
            </Card>

            <Card className="p-4">
              <p className="text-[11px] text-emerald-100/60">
                Missing Activity Info
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-amber-300">
                {dataQuality.missingInfoCount}
              </p>
              <p className="mt-1 text-[11px] text-emerald-100/50">
                Missing notes, source or facility
              </p>
            </Card>

            <Card className="p-4">
              <p className="text-[11px] text-emerald-100/60">
                Consumption &amp; Period Anomalies
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-amber-300">
                {dataQuality.unusualValueCount + dataQuality.extremeJumpCount}
              </p>
              <p className="mt-1 text-[11px] text-emerald-100/50">
                &gt;35% mean or &gt;50% PoP jump
              </p>
            </Card>

            <Card className="p-4">
              <p className="text-[11px] text-emerald-100/60">
                Potential Duplicates
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
                {dataQuality.duplicateCount}
              </p>
              <p className="mt-1 text-[11px] text-emerald-100/50">
                Matching date, category &amp; qty
              </p>
            </Card>

            <Card className="p-4">
              <p className="text-[11px] text-emerald-100/60">
                Unit / Factor Errors
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
                {dataQuality.invalidUnitCount + dataQuality.missingFactorCount}
              </p>
              <p className="mt-1 text-[11px] text-emerald-100/50">
                Invalid unit or zero factor
              </p>
            </Card>
          </div>

          {/* Quality Diagnostics List */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Automated Data Quality &amp; Anomaly Warnings
                </h2>
                <p className="text-xs text-emerald-100/60">
                  Flags missing metadata, statistical spikes, period jumps,
                  duplicates, and unit issues for review. Does not represent
                  regulatory certification.
                </p>
              </div>
            </div>

            {dataQuality.issues.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="No data quality anomalies detected"
                description="All records in the active period have valid units, non-zero factors, and complete notes."
              />
            ) : (
              <div className="divide-y divide-emerald-500/10 rounded-xl border border-emerald-500/15 bg-[#08120e]">
                {dataQuality.issues.map((issue) => {
                  const targetAct = periodActivities.find(
                    (a) => a.id === issue.activityId
                  );
                  return (
                    <div
                      key={issue.id}
                      className="flex flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-2.5">
                        {issue.severity === "high" ? (
                          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        ) : (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        )}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-white">
                              {issue.activityName}
                            </span>
                            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                              {issue.issueType}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-emerald-100/65">
                            {issue.detail} ({issue.date})
                          </p>
                        </div>
                      </div>

                      {targetAct && (
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openCalculationModal(targetAct)}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/10"
                          >
                            <Calculator className="h-3 w-3" />
                            Inspect
                          </button>
                          {canUpdate && (
                            <button
                              type="button"
                              onClick={() => openEditActivityModal(targetAct)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/20"
                            >
                              <Edit3 className="h-3 w-3" />
                              Resolve
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Activity Provenance & Verification Table */}
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-emerald-500/15 px-5 py-4">
              <History className="h-4 w-4 text-emerald-400" />
              <div>
                <h2 className="text-base font-semibold text-white">
                  Activity Provenance &amp; Verification Status
                </h2>
                <p className="text-xs text-emerald-100/60">
                  Tracks factor provenance, verification status, responsible
                  user, and timestamps
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase tracking-wider text-emerald-100/55">
                    <th className="px-5 py-3">Activity</th>
                    <th className="px-4 py-3">Factor Provenance</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Responsible User</th>
                    <th className="px-5 py-3 text-right">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-500/10">
                  {periodActivities.slice(0, 15).map((act) => (
                    <tr key={act.id} className="hover:bg-emerald-500/[0.04]">
                      <td className="px-5 py-3 font-medium text-white">
                        {act.name}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-emerald-200/80">
                        {act.sourceLabel}
                      </td>
                      <td className="px-4 py-3">
                        <VerificationBadge status={act.verificationStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                          {act.audit.lastAction}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-emerald-100/85">
                        {act.audit.responsibleUser}
                      </td>
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-emerald-100/60">
                        {act.audit.updatedAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Immutable Server Audit Log */}
          {auditLogs.length > 0 && (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-emerald-500/15 px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Server-Side Immutable Audit Log
                  </h2>
                  <p className="text-xs text-emerald-100/60">
                    Append-only event history recorded in PostgreSQL (records
                    cannot be edited or deleted via API)
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                  Latest {auditLogs.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase tracking-wider text-emerald-100/55">
                      <th className="px-5 py-3">Timestamp</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">Entity</th>
                      <th className="px-5 py-3">Entity ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-500/10">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-emerald-500/[0.04]">
                        <td className="px-5 py-2.5 font-mono text-[11px] tabular-nums text-emerald-100/65">
                          {log.createdAt.replace("T", " ").slice(0, 19)}
                        </td>
                        <td className="px-4 py-2.5 text-emerald-50">
                          {log.actorName}{" "}
                          <span className="text-[10px] text-emerald-100/45">
                            ({log.actorEmail})
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-emerald-100/80">
                          {log.entityType}
                        </td>
                        <td className="px-5 py-2.5 font-mono text-[11px] text-emerald-100/55">
                          {log.entityId}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

function ActivitiesContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") as ActivityCategory | null;
  return <ActivitiesList key={initialCat ?? "all"} initialCat={initialCat} />;
}

export default function ActivitiesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <SkeletonBlock className="h-14 w-full" />
          <SkeletonBlock className="h-96 w-full" />
        </div>
      }
    >
      <ActivitiesContent />
    </Suspense>
  );
}
