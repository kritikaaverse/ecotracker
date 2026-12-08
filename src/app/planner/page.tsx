"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Target,
  TrendingDown,
  X,
} from "lucide-react";
import { CATEGORY_CONFIGS } from "@/data/demoData";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { ReductionForecastChart } from "@/components/charts/ReductionForecastChart";
import { ScenarioComparisonChart } from "@/components/charts/ScenarioComparisonChart";
import {
  Card,
  DemoBanner,
  EmptyState,
  ScopeBadge,
  cn,
} from "@/components/ui/Primitives";
import {
  computeInitiativeAbatement,
  computeReductionForecast,
  formatNumberIN,
} from "@/lib/calculations";
import {
  ActivityCategory,
  EmissionScope,
  InitiativeStatus,
} from "@/types/ecotracker";

export default function PlannerPage() {
  const {
    currentOrganization,
    currentPeriod,
    orgInitiatives,
    updateInitiative,
    addInitiative,
    scenarioParams,
    updateScenarioParams,
    resetScenarioParams,
    scenarioResult,
    showToast,
    can,
  } = useEcoTracker();
  const canManageInitiatives = can("initiative:manage");
  const canManageScenarios = can("scenario:manage");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("Electricity");
  const [scope, setScope] = useState<EmissionScope>("Scope 2");
  const [maxAbatement, setMaxAbatement] = useState("120");
  const [owner, setOwner] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  const totalAbatedTco2e = useMemo(
    () =>
      Number(
        orgInitiatives
          .reduce((acc, init) => acc + computeInitiativeAbatement(init), 0)
          .toFixed(1)
      ),
    [orgInitiatives]
  );

  const baselineReductionPct =
    currentOrganization.baselineAnnualTco2e > 0
      ? Number(
          (
            (totalAbatedTco2e / currentOrganization.baselineAnnualTco2e) *
            100
          ).toFixed(1)
        )
      : 0;

  const forecastData = useMemo(
    () =>
      computeReductionForecast(
        currentOrganization.baselineAnnualTco2e,
        orgInitiatives
      ),
    [currentOrganization.baselineAnnualTco2e, orgInitiatives]
  );

  const handleCreateInitiative = async (e: React.FormEvent) => {
    e.preventDefault();
    const abVal = Number(maxAbatement);

    if (!title.trim() || Number.isNaN(abVal) || abVal <= 0) {
      setFormError("Enter an initiative title and positive abatement target.");
      return;
    }

    await addInitiative({
      organizationId: currentOrganization.id,
      title: title.trim(),
      category,
      targetScope: scope,
      status: "Planned",
      adoptionPct: 50,
      maxAnnualAbatementTco2e: abVal,
      owner: owner.trim() || "Kritika (Sustainability Manager)",
      timeline: "Q4 FY26 – Q2 FY27",
      description:
        description.trim() ||
        "Custom abatement lever modeled in EcoTracker Reduction Planner.",
    });

    setTitle("");
    setOwner("");
    setDescription("");
    setFormError("");
    setShowCreateModal(false);
  };

  const sliders = [
    {
      key: "electricityReductionPct" as const,
      label: "Electricity Demand Reduction",
      scope: "Scope 2",
      value: scenarioParams.electricityReductionPct,
      hint: "VFD retrofits, compressor leak audits & furnace scheduling",
    },
    {
      key: "renewableElectricityPct" as const,
      label: "Renewable Electricity Adoption",
      scope: "Scope 2",
      value: scenarioParams.renewableElectricityPct,
      hint: "Rooftop solar + open-access renewable wheeling on remaining load",
    },
    {
      key: "dieselReductionPct" as const,
      label: "Diesel Consumption Reduction",
      scope: "Scope 1",
      value: scenarioParams.dieselReductionPct,
      hint: "BESS peak-shaving & yard forklift electrification",
    },
    {
      key: "travelReductionPct" as const,
      label: "Business Travel Reduction",
      scope: "Scope 3",
      value: scenarioParams.travelReductionPct,
      hint: "Virtual vendor audits & rail preference over short-haul flights",
    },
    {
      key: "wasteReductionPct" as const,
      label: "Waste Generation Reduction",
      scope: "Scope 3",
      value: scenarioParams.wasteReductionPct,
      hint: "Scrap segregation & industrial co-processing diversion",
    },
  ];

  return (
    <div className="space-y-6">
      <DemoBanner />

      {/* WHAT-IF SUSTAINABILITY SIMULATOR */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-emerald-500/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-semibold text-white">
                What-If Sustainability Scenario Simulator
              </h2>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                Deterministic Estimate
              </span>
            </div>
            <p className="mt-1 text-xs text-emerald-100/60">
              Modeled directly from {currentOrganization.name} logged activity data (
              {currentPeriod.shortLabel}). Forecasts are estimates, not guaranteed outcomes.
            </p>
          </div>
          <button
            type="button"
            onClick={resetScenarioParams}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-emerald-500/20 bg-[#08120e] px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Sliders
          </button>
        </div>

        {/* Scenario Summary KPIs */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-4">
            <p className="text-[11px] text-emerald-100/60">Current Baseline</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-white">
              {formatNumberIN(scenarioResult.baselineTotalTco2e, 1)}{" "}
              <span className="text-xs font-normal text-emerald-100/55">
                tCO2e
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <p className="text-[11px] text-emerald-200/80">
              Projected Emissions (Estimate)
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-300">
              {formatNumberIN(scenarioResult.projectedTotalTco2e, 1)}{" "}
              <span className="text-xs font-normal text-emerald-200/70">
                tCO2e
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-teal-400/25 bg-teal-400/10 p-4">
            <p className="text-[11px] text-teal-200/80">
              Estimated Emissions Saved
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-teal-300">
              -{formatNumberIN(scenarioResult.savedTco2e, 1)}{" "}
              <span className="text-xs font-normal text-teal-200/70">
                tCO2e
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-4">
            <p className="text-[11px] text-emerald-100/60">
              Estimated Percentage Reduction
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-300">
              -{scenarioResult.reductionPct}%
            </p>
          </div>
        </div>

        {/* Sliders + Before/After Chart */}
        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="space-y-3.5 xl:col-span-5">
            {sliders.map((s) => (
              <div
                key={s.key}
                className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{s.label}</span>
                    <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      {s.scope}
                    </span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-emerald-300">
                    {s.value}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={s.value}
                  onChange={(e) =>
                    updateScenarioParams({ [s.key]: Number(e.target.value) })
                  }
                  aria-label={s.label}
                  className="mt-2 w-full accent-emerald-500"
                />
                <p className="mt-1 text-[11px] text-emerald-100/50">
                  {s.hint}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-4 xl:col-span-7">
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-4">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-100/75">
                Before vs. After Scope-Wise Impact (Estimate)
              </h3>
              <ScenarioComparisonChart data={scenarioResult.scopeImpact} />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {scenarioResult.scopeImpact.map((item) => (
                <div
                  key={item.scope}
                  className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5 text-xs"
                >
                  <ScopeBadge scope={item.scope} />
                  <div className="mt-2 space-y-0.5 font-mono tabular-nums">
                    <p className="text-[11px] text-emerald-100/60">
                      Baseline: {formatNumberIN(item.baselineTco2e, 1)} t
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Projected: {formatNumberIN(item.projectedTco2e, 1)} t
                    </p>
                    <p className="text-[11px] text-emerald-300">
                      Saved: -{formatNumberIN(item.savedTco2e, 1)} tCO2e
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Reduction Initiatives Pipeline */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-100/65">
            <span>Initiative Pipeline Abatement (Est.)</span>
            <TrendingDown className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-300">
            -{formatNumberIN(totalAbatedTco2e, 1)}{" "}
            <span className="text-xs font-normal text-emerald-200/70">
              tCO2e/yr
            </span>
          </p>
          <p className="mt-1 text-[11px] text-emerald-100/55">
            {baselineReductionPct}% vs. {currentOrganization.baselineAnnualTco2e} t annual baseline
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-emerald-100/65">
            <span>Tracked Initiatives</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-white">
            {orgInitiatives.length}
          </p>
          <p className="mt-1 text-[11px] text-emerald-100/55">
            Active, planned &amp; completed plant projects
          </p>
        </Card>

        <Card className="flex flex-col justify-between p-4">
          <span className="text-xs text-emerald-100/65">Add Abatement Lever</span>
          {canManageInitiatives ? (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-emerald-950 shadow-[0_0_20px_-5px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              New Reduction Initiative
            </button>
          ) : (
            <p className="mt-3 text-[11px] text-emerald-100/55">
              Read-only view ({canManageScenarios ? "Analyst" : "Viewer"}).
            </p>
          )}
        </Card>
      </div>

      {/* Forecast Trajectory Chart */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">
              Quarterly Initiative Rollout Trajectory (Estimate)
            </h2>
            <p className="text-xs text-emerald-100/60">
              Updates dynamically as you adjust initiative adoption sliders below
            </p>
          </div>
          <span className="font-mono text-xs text-emerald-300">
            Estimated Trajectory: -{baselineReductionPct}% vs. baseline
          </span>
        </div>
        <ReductionForecastChart data={forecastData} />
      </Card>

      {/* Initiatives List */}
      {orgInitiatives.length === 0 ? (
        <EmptyState
          icon={<Target className="h-5 w-5" />}
          title="No reduction initiatives configured"
          description="Create an energy, fuel, or logistics abatement project to model annual tCO2e reductions."
          action={
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950"
            >
              <Plus className="h-3.5 w-3.5" />
              New Initiative
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {orgInitiatives.map((init) => {
            const realizedAbatement = computeInitiativeAbatement(init);
            return (
              <Card key={init.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <ScopeBadge scope={init.targetScope} />
                      <span className="rounded-full border border-emerald-500/20 bg-[#08120e] px-2.5 py-0.5 text-[11px] text-emerald-100/70">
                        {init.category}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-white">
                      {init.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-emerald-100/65">
                      {init.description}
                    </p>
                  </div>

                  <select
                    aria-label={`Status for ${init.title}`}
                    disabled={!canManageInitiatives}
                    value={init.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as InitiativeStatus;
                      void updateInitiative(init.id, {
                        status: nextStatus,
                        adoptionPct:
                          nextStatus === "Completed" ? 100 : init.adoptionPct,
                      });
                      showToast(
                        "Initiative status updated",
                        `${init.title} → ${nextStatus}`,
                        "info"
                      );
                    }}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium focus:outline-none",
                      init.status === "Completed" &&
                        "border-emerald-500/40 bg-emerald-500/15 text-emerald-200",
                      init.status === "Active" &&
                        "border-teal-400/40 bg-teal-400/15 text-teal-200",
                      init.status === "Planned" &&
                        "border-amber-500/35 bg-amber-500/10 text-amber-200"
                    )}
                  >
                    <option value="Planned">Planned</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                {/* Adoption Slider */}
                <div className="mt-4 rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-emerald-100/75">
                      Rollout Adoption
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-emerald-300">
                      {init.status === "Completed" ? 100 : init.adoptionPct}%
                      &nbsp;&middot;&nbsp;-{realizedAbatement} tCO2e/yr (est.)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    disabled={!canManageInitiatives || init.status === "Completed"}
                    value={init.status === "Completed" ? 100 : init.adoptionPct}
                    onChange={(e) =>
                      void updateInitiative(init.id, {
                        adoptionPct: Number(e.target.value),
                      })
                    }
                    className="mt-2.5 w-full accent-emerald-500 disabled:opacity-60"
                    aria-label={`Rollout adoption for ${init.title}`}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-emerald-500/10 pt-3 text-[11px]">
                  <div>
                    <span className="text-emerald-100/45">Timeline: </span>
                    <span className="font-medium text-emerald-100/85">
                      {init.timeline}
                    </span>
                  </div>
                  <div className="truncate">
                    <span className="text-emerald-100/45">Lead: </span>
                    <span className="font-medium text-emerald-100/85">
                      {init.owner}
                    </span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Initiative Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/25 bg-[#0a1310] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-500/15 pb-3">
              <h2 className="text-base font-semibold text-white">
                New Reduction Initiative
              </h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1 text-emerald-100/60 hover:bg-emerald-500/10"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateInitiative} className="mt-4 space-y-4">
              {formError && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                  {formError}
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs text-emerald-100/80">
                  Initiative Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Waste Heat Recovery on Annealing Line"
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs text-emerald-100/80">
                    Target Scope
                  </label>
                  <select
                    value={scope}
                    onChange={(e) => setScope(e.target.value as EmissionScope)}
                    className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="Scope 1">Scope 1</option>
                    <option value="Scope 2">Scope 2</option>
                    <option value="Scope 3">Scope 3</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-emerald-100/80">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ActivityCategory)
                    }
                    className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                  >
                    {CATEGORY_CONFIGS.map((c) => (
                      <option key={c.category} value={c.category}>
                        {c.category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-emerald-100/80">
                  Estimated Max Annual Abatement (tCO2e/yr)
                </label>
                <input
                  type="number"
                  min="1"
                  value={maxAbatement}
                  onChange={(e) => setMaxAbatement(e.target.value)}
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-emerald-100/80">
                  Owner
                </label>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="e.g., Kritika (Sustainability Manager)"
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-emerald-100/80">
                  Implementation Notes
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-emerald-500/20 px-4 py-2 text-xs text-emerald-100/80 hover:bg-emerald-500/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Add Initiative
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
