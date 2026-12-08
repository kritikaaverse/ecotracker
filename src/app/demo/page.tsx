"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Lightbulb,
  Lock,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { DataConfidencePanel } from "@/components/dashboard/DataConfidencePanel";
import { HotspotsGrid } from "@/components/dashboard/HotspotsGrid";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { RecentActivitiesTable } from "@/components/dashboard/RecentActivitiesTable";
import { MonthlyEmissionsChart } from "@/components/charts/MonthlyEmissionsChart";
import { ScenarioComparisonChart } from "@/components/charts/ScenarioComparisonChart";
import { ScopeBreakdownCard } from "@/components/charts/ScopeBreakdownCard";
import {
  Card,
  DemoBanner,
  ScopeBadge,
  cn,
} from "@/components/ui/Primitives";
import { formatNumberIN } from "@/lib/calculations";

type DemoTab = "overview" | "activities" | "insights" | "simulator";

export default function DemoSandboxPage() {
  const {
    periodActivities,
    currentOrganization,
    currentPeriod,
    dataQuality,
    insights,
    scenarioParams,
    updateScenarioParams,
    resetScenarioParams,
    scenarioResult,
    openCalculationModal,
  } = useEcoTracker();

  const [tab, setTab] = useState<DemoTab>("overview");
  const [search, setSearch] = useState("");

  const filteredDemoActivities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return periodActivities;
    return periodActivities.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.scope.toLowerCase().includes(q)
    );
  }, [periodActivities, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <DemoBanner />
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400"
        >
          <Lock className="h-3.5 w-3.5" />
          Sign In for Persisted Workspace
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl border border-emerald-500/20 bg-[#08120e] p-1">
          {[
            { id: "overview" as const, label: "Overview", icon: Activity },
            {
              id: "activities" as const,
              label: `Activities & Quality (${periodActivities.length})`,
              icon: ClipboardCheck,
            },
            {
              id: "insights" as const,
              label: `Insights (${insights.length})`,
              icon: Lightbulb,
            },
            {
              id: "simulator" as const,
              label: "What-If Simulator",
              icon: SlidersHorizontal,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                  tab === item.id
                    ? "bg-emerald-500/20 text-emerald-200 shadow-sm"
                    : "text-emerald-100/60 hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/65">
          <span className="rounded-lg border border-emerald-500/20 bg-[#0b1511] px-3 py-1.5 font-mono tabular-nums">
            {currentPeriod.dateRangeLabel}
          </span>
          <span className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-amber-200">
            Read-Only Sandbox
          </span>
        </div>
      </div>

      {tab === "overview" && (
        <>
          <KpiGrid />
          <DataConfidencePanel />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <MonthlyEmissionsChart />
            </div>
            <div className="xl:col-span-5">
              <ScopeBreakdownCard />
            </div>
          </div>

          <HotspotsGrid />

          <RecentActivitiesTable
            activities={periodActivities}
            title="Sample Activity Ledger (Read-Only)"
            subtitle={`Illustrative synthetic entries for ${currentOrganization.name} (${currentPeriod.shortLabel})`}
            limit={7}
          />
        </>
      )}

      {tab === "activities" && (
        <div className="space-y-6">
          <Card className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sample activity, category, or scope..."
                aria-label="Search demo activities"
                className="h-9 w-full max-w-sm rounded-xl border border-emerald-500/20 bg-[#070f0c] px-3 text-xs text-white placeholder:text-emerald-100/35 focus:border-emerald-400 focus:outline-none"
              />
              <span className="text-xs text-emerald-100/65">
                {dataQuality.issues.length} data quality warnings flagged
              </span>
            </div>
          </Card>

          <RecentActivitiesTable
            activities={filteredDemoActivities}
            title="Illustrative Activity Ledger"
            subtitle="Click 'View Calculation' on any row to inspect formulas and factor provenance"
          />

          {dataQuality.issues.length > 0 && (
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-semibold text-white">
                Flagged Data Quality Warnings ({dataQuality.issues.length})
              </h2>
              <div className="divide-y divide-emerald-500/10 rounded-xl border border-emerald-500/15 bg-[#08120e]">
                {dataQuality.issues.slice(0, 8).map((issue) => {
                  const act = periodActivities.find(
                    (a) => a.id === issue.activityId
                  );
                  return (
                    <div
                      key={issue.id}
                      className="flex flex-col gap-2 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <div>
                          <p className="font-medium text-white">
                            {issue.activityName}{" "}
                            <span className="ml-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-300">
                              {issue.issueType}
                            </span>
                          </p>
                          <p className="text-[11px] text-emerald-100/60">
                            {issue.detail} ({issue.date})
                          </p>
                        </div>
                      </div>
                      {act && (
                        <button
                          type="button"
                          onClick={() => openCalculationModal(act)}
                          className="inline-flex items-center gap-1 self-start rounded-lg border border-emerald-500/20 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-500/10"
                        >
                          <Calculator className="h-3 w-3" />
                          Inspect
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === "insights" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {insights.map((insight) => (
            <Card key={insight.id} className="p-5">
              <div className="flex items-center justify-between gap-2">
                <ScopeBadge scope={insight.scope} />
                <span className="rounded-lg border border-emerald-500/20 bg-[#08120e] px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                  {insight.metricBadge}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-white">
                {insight.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">
                {insight.summary}
              </p>
              <div className="mt-3 rounded-xl border border-emerald-500/15 bg-[#07100c] px-3.5 py-2.5 font-mono text-[11px] text-emerald-100/80">
                {insight.calculationBasis}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                {insight.recommendedAction}
              </p>
            </Card>
          ))}
        </div>
      )}

      {tab === "simulator" && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-500/15 pb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                What-If Sustainability Scenario Simulator (Read-Only Demo)
              </h2>
              <p className="text-xs text-emerald-100/60">
                Adjust levers to preview deterministic scope reductions on{" "}
                {currentOrganization.name}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void resetScenarioParams()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-[#08120e] px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-4">
              <p className="text-[11px] text-emerald-100/60">Baseline</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white">
                {formatNumberIN(scenarioResult.baselineTotalTco2e, 1)} tCO2e
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
              <p className="text-[11px] text-emerald-200/80">Projected</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-300">
                {formatNumberIN(scenarioResult.projectedTotalTco2e, 1)} tCO2e
              </p>
            </div>
            <div className="rounded-xl border border-teal-400/25 bg-teal-400/10 p-4">
              <p className="text-[11px] text-teal-200/80">Estimated Saved</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-teal-300">
                -{formatNumberIN(scenarioResult.savedTco2e, 1)} t (-
                {scenarioResult.reductionPct}%)
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="space-y-3 xl:col-span-5">
              {[
                {
                  key: "electricityReductionPct" as const,
                  label: "Electricity Demand Reduction",
                  val: scenarioParams.electricityReductionPct,
                },
                {
                  key: "renewableElectricityPct" as const,
                  label: "Renewable Electricity Adoption",
                  val: scenarioParams.renewableElectricityPct,
                },
                {
                  key: "dieselReductionPct" as const,
                  label: "Diesel Reduction",
                  val: scenarioParams.dieselReductionPct,
                },
                {
                  key: "travelReductionPct" as const,
                  label: "Business Travel Reduction",
                  val: scenarioParams.travelReductionPct,
                },
                {
                  key: "wasteReductionPct" as const,
                  label: "Waste Reduction",
                  val: scenarioParams.wasteReductionPct,
                },
              ].map((s) => (
                <div
                  key={s.key}
                  className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3"
                >
                  <div className="flex justify-between text-xs">
                    <span className="text-white">{s.label}</span>
                    <span className="font-mono text-emerald-300">{s.val}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={s.val}
                    aria-label={s.label}
                    onChange={(e) =>
                      void updateScenarioParams({
                        [s.key]: Number(e.target.value),
                      })
                    }
                    className="mt-2 w-full accent-emerald-500"
                  />
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-4 xl:col-span-7">
              <ScenarioComparisonChart data={scenarioResult.scopeImpact} />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
