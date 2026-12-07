"use client";

import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, SkeletonBlock, cn, useIsMounted } from "@/components/ui/Primitives";
import { formatNumberIN } from "@/lib/calculations";

const SCOPE_COLORS: Record<string, string> = {
  "Scope 1": "#f59e0b",
  "Scope 2": "#10b981",
  "Scope 3": "#2dd4bf",
};

interface DonutTooltipItem {
  name?: string;
  value?: number;
  payload?: {
    name: string;
    value: number;
    pct: string;
  };
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: DonutTooltipItem[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="rounded-xl border border-emerald-500/30 bg-[#08120e]/95 px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-white">{item.name}</p>
      <p className="font-mono tabular-nums text-emerald-300">
        {formatNumberIN(item.value, 1)} tCO2e ({item.pct}%)
      </p>
    </div>
  );
}

export function ScopeBreakdownCard() {
  const { kpi, categoryBreakdown, isTransitioning } = useEcoTracker();
  const mounted = useIsMounted();

  const total = Math.max(kpi.totalTco2e, 0.01);
  const scopeSlices = [
    {
      name: "Scope 1",
      value: kpi.scope1Tco2e,
      pct: ((kpi.scope1Tco2e / total) * 100).toFixed(1),
      color: SCOPE_COLORS["Scope 1"],
    },
    {
      name: "Scope 2",
      value: kpi.scope2Tco2e,
      pct: ((kpi.scope2Tco2e / total) * 100).toFixed(1),
      color: SCOPE_COLORS["Scope 2"],
    },
    {
      name: "Scope 3",
      value: kpi.scope3Tco2e,
      pct: ((kpi.scope3Tco2e / total) * 100).toFixed(1),
      color: SCOPE_COLORS["Scope 3"],
    },
  ];

  return (
    <Card className="flex flex-col justify-between p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-white">
          Emission Breakdown
        </h2>
        <p className="mt-0.5 text-xs text-emerald-100/60">
          Scope proportions &amp; category-wise distribution
        </p>

        {/* Donut + Scope Proportions */}
        <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="relative h-[168px] w-full">
            {!mounted || isTransitioning ? (
              <SkeletonBlock className="h-full w-full rounded-full" />
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={scopeSlices}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="rgba(6, 10, 8, 0.8)"
                      strokeWidth={2}
                    >
                      {scopeSlices.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DonutTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-base font-semibold tabular-nums text-white">
                    {formatNumberIN(kpi.totalTco2e, 0)}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-100/55">
                    tCO2e
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="space-y-2.5">
            {scopeSlices.map((s) => (
              <div
                key={s.name}
                className="flex items-center justify-between rounded-xl border border-emerald-500/10 bg-[#08120e] px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  <span className="text-xs font-medium text-emerald-50">
                    {s.name}
                  </span>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <span className="font-semibold text-white">{s.pct}%</span>
                  <span className="ml-1.5 text-[10px] text-emerald-100/50">
                    ({formatNumberIN(s.value, 0)}t)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category-wise Breakdown */}
      <div className="mt-5 border-t border-emerald-500/15 pt-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-100/65">
            Category-Wise Share
          </h3>
          <span className="text-[11px] text-emerald-100/45">
            {categoryBreakdown.length} categories
          </span>
        </div>

        <div className="space-y-2.5">
          {categoryBreakdown.slice(0, 6).map((cat) => (
            <div key={cat.category} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="truncate font-medium text-emerald-50">
                  {cat.category}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-emerald-200/85">
                  {formatNumberIN(cat.tco2e, 1)} t{" "}
                  <span className="text-emerald-100/45">
                    ({cat.percentage}%)
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-950/75">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    cat.scope === "Scope 1" && "bg-amber-400",
                    cat.scope === "Scope 2" && "bg-emerald-400",
                    cat.scope === "Scope 3" && "bg-teal-400"
                  )}
                  style={{ width: `${Math.max(3, cat.percentage)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
