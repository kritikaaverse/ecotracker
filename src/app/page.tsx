"use client";

import React from "react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { DemoBanner } from "@/components/ui/Primitives";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { MonthlyEmissionsChart } from "@/components/charts/MonthlyEmissionsChart";
import { ScopeBreakdownCard } from "@/components/charts/ScopeBreakdownCard";
import { HotspotsGrid } from "@/components/dashboard/HotspotsGrid";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentActivitiesTable } from "@/components/dashboard/RecentActivitiesTable";
import { DataConfidencePanel } from "@/components/dashboard/DataConfidencePanel";

export default function OverviewPage() {
  const { periodActivities, currentOrganization, currentPeriod } =
    useEcoTracker();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <DemoBanner />
        <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/65">
          <span className="rounded-lg border border-emerald-500/20 bg-[#0b1511] px-3 py-1.5">
            Sector: <strong className="text-emerald-100">{currentOrganization.sector}</strong>
          </span>
          <span className="rounded-lg border border-emerald-500/20 bg-[#0b1511] px-3 py-1.5 font-mono tabular-nums">
            {currentPeriod.dateRangeLabel}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <KpiGrid />

      {/* Emission Factor Coverage & Data Quality */}
<DataConfidencePanel />

      {/* Emissions Analytics & Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <MonthlyEmissionsChart />
        </div>
        <div className="xl:col-span-5">
          <ScopeBreakdownCard />
        </div>
      </div>

      {/* Emission Hotspots */}
      <HotspotsGrid />

      {/* Quick Actions */}
      <QuickActions />

      {/* Recent Activities */}
      <RecentActivitiesTable
        activities={periodActivities}
        title="Recent Activities"
        subtitle={`Most recent entries logged for ${currentOrganization.name} (${currentPeriod.shortLabel})`}
        limit={7}
      />
    </div>
  );
}
