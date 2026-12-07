"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpDown,
  Download,
  Filter,
  Plus,
  Search,
  X,
} from "lucide-react";
import { CATEGORY_CONFIGS } from "@/data/demoData";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { RecentActivitiesTable } from "@/components/dashboard/RecentActivitiesTable";
import { Card, DemoBanner, SkeletonBlock } from "@/components/ui/Primitives";
import { buildActivitiesCsv, formatNumberIN } from "@/lib/calculations";
import { ActivityCategory, EmissionScope } from "@/types/ecotracker";

type SortKey = "date-desc" | "date-asc" | "co2e-desc" | "qty-desc";

function ActivitiesList({
  initialCat,
}: {
  initialCat: ActivityCategory | null;
}) {
  const {
    periodActivities,
    currentOrganization,
    currentPeriod,
    openAddActivityModal,
    showToast,
  } = useEcoTracker();

  const [query, setQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<EmissionScope | "All">("All");
  const [categoryFilter, setCategoryFilter] = useState<
    ActivityCategory | "All"
  >(initialCat ?? "All");
  const [sortBy, setSortBy] = useState<SortKey>("date-desc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = periodActivities.filter((act) => {
      if (scopeFilter !== "All" && act.scope !== scopeFilter) return false;
      if (categoryFilter !== "All" && act.category !== categoryFilter)
        return false;
      if (
        q &&
        !act.name.toLowerCase().includes(q) &&
        !act.category.toLowerCase().includes(q) &&
        !(act.notes ?? "").toLowerCase().includes(q)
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
  }, [periodActivities, query, scopeFilter, categoryFilter, sortBy]);

  const filteredTotalTco2e = useMemo(
    () => filtered.reduce((acc, a) => acc + a.co2eKg, 0) / 1000,
    [filtered]
  );

  const handleExportCsv = () => {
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
    query !== "" || scopeFilter !== "All" || categoryFilter !== "All";

  return (
    <div className="space-y-6">
      <DemoBanner />

      {/* Filter & Export Bar */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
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
                setCategoryFilter(e.target.value as ActivityCategory | "All")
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
              {filtered.length} rows &middot; {formatNumberIN(filteredTotalTco2e, 1)} tCO2e
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filtered.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0b1712] px-3.5 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/50 hover:text-white disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              Export CSV
            </button>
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
          </div>
        </div>
      </Card>

      <RecentActivitiesTable
        activities={filtered}
        title="Activity Ledger"
        subtitle={`${currentOrganization.name} · ${currentPeriod.label} — Edit or delete any entry`}
        showActions
      />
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
