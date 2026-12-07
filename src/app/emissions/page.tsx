"use client";

import React, { useMemo, useState } from "react";
import { Activity, Factory, Gauge, IndianRupee, Layers } from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { MonthlyEmissionsChart } from "@/components/charts/MonthlyEmissionsChart";
import { ScopeBreakdownCard } from "@/components/charts/ScopeBreakdownCard";
import { Card, DemoBanner, ScopeBadge, cn } from "@/components/ui/Primitives";
import { formatNumberIN } from "@/lib/calculations";
import { EmissionScope } from "@/types/ecotracker";

export default function EmissionsPage() {
  const {
    currentOrganization,
    currentPeriod,
    kpi,
    categoryBreakdown,
    periodActivities,
    settings,
  } = useEcoTracker();
  const [scopeFilter, setScopeFilter] = useState<EmissionScope | "All">("All");

  const filteredBreakdown = useMemo(() => {
    if (scopeFilter === "All") return categoryBreakdown;
    return categoryBreakdown.filter((c) => c.scope === scopeFilter);
  }, [categoryBreakdown, scopeFilter]);

  const intensityStatus =
    kpi.intensityPerTonne <= settings.intensityTargetPerTonne
      ? "Within Target"
      : "Above Target";

  return (
    <div className="space-y-6">
      <DemoBanner />

      {/* Operational Intensity Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-100/65">
            <span>Output Carbon Intensity</span>
            <Gauge className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
            {kpi.intensityPerTonne}{" "}
            <span className="text-xs font-normal text-emerald-200/70">
              tCO2e / tonne
            </span>
          </p>
          <p className="mt-1 text-[11px] text-emerald-300">
            {intensityStatus} (Target: {settings.intensityTargetPerTonne} tCO2e/t)
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-100/65">
            <span>Revenue Carbon Intensity</span>
            <IndianRupee className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
            {kpi.intensityPerCr}{" "}
            <span className="text-xs font-normal text-emerald-200/70">
              tCO2e / ₹ Cr
            </span>
          </p>
          <p className="mt-1 text-[11px] text-emerald-100/55">
            Based on ₹{currentOrganization.annualRevenueCr} Cr annualized turnover
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-100/65">
            <span>Grid Region &amp; Plant</span>
            <Factory className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 truncate text-sm font-semibold text-white">
            {currentOrganization.gridRegion}
          </p>
          <p className="mt-1 truncate text-[11px] text-emerald-100/55">
            {currentOrganization.plantLocation}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-100/65">
            <span>Logged Data Points</span>
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
            {periodActivities.length}
          </p>
          <p className="mt-1 text-[11px] text-emerald-100/55">
            {currentPeriod.label}
          </p>
        </Card>
      </div>

      {/* Main Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <MonthlyEmissionsChart />
        </div>
        <div className="xl:col-span-5">
          <ScopeBreakdownCard />
        </div>
      </div>

      {/* Category Attribution Matrix */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-emerald-500/15 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-white">
                Category-Wise Attribution Matrix
              </h2>
              <p className="text-xs text-emerald-100/60">
                Filterable breakdown across direct fuels, grid electricity &amp; value chain
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["All", "Scope 1", "Scope 2", "Scope 3"] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScopeFilter(sc)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition",
                  scopeFilter === sc
                    ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-200"
                    : "border-emerald-500/15 bg-[#08120e] text-emerald-100/60 hover:text-white"
                )}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase tracking-wider text-emerald-100/55">
                <th className="px-5 py-3">Emission Category</th>
                <th className="px-4 py-3">Scope</th>
                <th className="px-4 py-3 text-right">Records</th>
                <th className="px-4 py-3 text-right">Total tCO2e</th>
                <th className="px-5 py-3 text-right">Share of Period</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {filteredBreakdown.map((item) => (
                <tr
                  key={item.category}
                  className="transition-colors hover:bg-emerald-500/[0.04]"
                >
                  <td className="px-5 py-3.5 font-medium text-white">
                    {item.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <ScopeBadge scope={item.scope} />
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-emerald-100/75">
                    {item.recordCount}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-emerald-300">
                    {formatNumberIN(item.tco2e, 2)} tCO2e
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-emerald-100/80">
                    {item.percentage}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
