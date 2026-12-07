"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SkeletonBlock, useIsMounted } from "@/components/ui/Primitives";
import { EmissionScope } from "@/types/ecotracker";

interface ScopeImpactPoint {
  scope: EmissionScope;
  baselineTco2e: number;
  projectedTco2e: number;
  savedTco2e: number;
}

function ScenarioTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload?: ScopeImpactPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-[#08120e]/95 p-3 text-xs shadow-xl">
      <p className="mb-1.5 font-semibold text-white">{label}</p>
      <div className="space-y-1 font-mono tabular-nums">
        <p className="text-emerald-100/70">
          Baseline: <span className="text-white">{pt.baselineTco2e} tCO2e</span>
        </p>
        <p className="text-emerald-300">
          Projected: <span className="font-semibold">{pt.projectedTco2e} tCO2e</span>
        </p>
        <p className="text-teal-300">
          Estimated Saved: <span>-{pt.savedTco2e} tCO2e</span>
        </p>
      </div>
    </div>
  );
}

export function ScenarioComparisonChart({
  data,
}: {
  data: ScopeImpactPoint[];
}) {
  const mounted = useIsMounted();

  if (!mounted) {
    return <SkeletonBlock className="h-[260px] w-full" />;
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
          barGap={6}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(52, 211, 153, 0.1)"
            vertical={false}
          />
          <XAxis
            dataKey="scope"
            stroke="rgba(236, 243, 239, 0.55)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="rgba(236, 243, 239, 0.55)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            unit="t"
          />
          <Tooltip
            cursor={{ fill: "rgba(16, 185, 129, 0.06)" }}
            content={<ScenarioTooltip />}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
          />
          <Bar
            dataKey="baselineTco2e"
            name="Current Baseline (tCO2e)"
            fill="#475569"
            radius={[6, 6, 0, 0]}
          />
          <Bar
            dataKey="projectedTco2e"
            name="Projected Estimate (tCO2e)"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
