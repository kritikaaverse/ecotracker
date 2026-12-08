"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Flame,
  SlidersHorizontal,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import {
  Card,
  DemoBanner,
  EmptyState,
  ScopeBadge,
  cn,
} from "@/components/ui/Primitives";
import { DeterministicInsight } from "@/types/ecotracker";

export default function InsightsPage() {
  const { insights, settings, updateSettings, currentOrganization, can } =
    useEcoTracker();
  const canUpdateSettings = can("settings:update");
  const [severityFilter, setSeverityFilter] = useState<
    DeterministicInsight["severity"] | "all"
  >("all");

  const visibleInsights = useMemo(() => {
    if (severityFilter === "all") return insights;
    return insights.filter((i) => i.severity === severityFilter);
  }, [insights, severityFilter]);

  return (
    <div className="space-y-6">
      <DemoBanner />

      {/* Deterministic Engine Controls */}
      <Card className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-semibold text-white">
                Deterministic Rule &amp; Variance Diagnostics
              </h2>
            </div>
            <p className="mt-1 text-xs text-emerald-100/60">
              All insights below are computed transparently from logged{" "}
              {currentOrganization.name} activity shares, period-over-period deltas,
              and your configurable anomaly threshold.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-[#08120e] px-3 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-400" />
              <label
                htmlFor="threshold-range"
                className="text-xs text-emerald-100/80"
              >
                Spike Threshold:
              </label>
              <input
                id="threshold-range"
                type="range"
                min={3}
                max={25}
                disabled={!canUpdateSettings}
                title={
                  canUpdateSettings
                    ? "Adjust spike alert threshold"
                    : "Requires Admin or Owner role to modify workspace thresholds"
                }
                value={settings.alertThresholdPct}
                onChange={(e) =>
                  void updateSettings({
                    alertThresholdPct: Number(e.target.value),
                  })
                }
                className="w-24 accent-emerald-500 disabled:opacity-50"
              />
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                +{settings.alertThresholdPct}%
              </span>
            </div>

            <div className="inline-flex rounded-xl border border-emerald-500/20 bg-[#08120e] p-1">
              {(["all", "critical", "warning", "opportunity"] as const).map(
                (sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverityFilter(sev)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition",
                      severityFilter === sev
                        ? "bg-emerald-500/20 text-emerald-200"
                        : "text-emerald-100/55 hover:text-white"
                    )}
                  >
                    {sev}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Insights Cards */}
      {visibleInsights.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="h-5 w-5" />}
          title="No diagnostics match this filter"
          description="Adjust the severity filter or spike threshold slider above to inspect all calculated findings."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleInsights.map((insight) => {
            const isCrit = insight.severity === "critical";
            const isWarn = insight.severity === "warning";

            return (
              <Card
                key={insight.id}
                className="flex flex-col justify-between p-5 hover:border-emerald-400/30"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                          isCrit &&
                            "border-rose-500/35 bg-rose-500/15 text-rose-300",
                          isWarn &&
                            "border-amber-500/35 bg-amber-500/15 text-amber-300",
                          !isCrit &&
                            !isWarn &&
                            "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                        )}
                      >
                        {isCrit ? (
                          <Flame className="h-3 w-3" />
                        ) : isWarn ? (
                          <AlertTriangle className="h-3 w-3" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3" />
                        )}
                        {insight.severity}
                      </span>
                      <ScopeBadge scope={insight.scope} />
                    </div>
                    <span className="rounded-lg border border-emerald-500/20 bg-[#08120e] px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-emerald-300">
                      {insight.metricBadge}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-white">
                    {insight.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">
                    {insight.summary}
                  </p>

                  <div className="mt-3 rounded-xl border border-emerald-500/15 bg-[#07100c] px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300/75">
                      Calculation Basis
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-emerald-100/80">
                      {insight.calculationBasis}
                    </p>
                  </div>

                  <p className="mt-3 text-xs text-emerald-200/85">
                    <strong className="text-emerald-300">Next step:</strong>{" "}
                    {insight.recommendedAction}
                  </p>
                </div>

                <div className="mt-4 flex justify-end border-t border-emerald-500/10 pt-3">
                  <Link
                    href={insight.targetRoute}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
                  >
                    {insight.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
