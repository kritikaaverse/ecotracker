"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SkeletonBlock, useIsMounted } from "@/components/ui/Primitives";

interface ForecastPoint {
  quarter: string;
  baseline: number;
  projected: number;
  abated: number;
}

function ForecastTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload?: ForecastPoint }>;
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
          Unabated Baseline: <span className="text-white">{pt.baseline} t</span>
        </p>
        <p className="text-emerald-300">
          Projected After Levers: <span className="font-semibold">{pt.projected} t</span>
        </p>
        <p className="text-teal-300">
          Quarterly Abatement: <span>-{pt.abated} tCO2e</span>
        </p>
      </div>
    </div>
  );
}

export function ReductionForecastChart({
  data,
}: {
  data: ForecastPoint[];
}) {
  const mounted = useIsMounted();

  if (!mounted) {
    return <SkeletonBlock className="h-[260px] w-full" />;
  }

  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
        >
          <defs>
            <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(52, 211, 153, 0.1)"
            vertical={false}
          />
          <XAxis
            dataKey="quarter"
            stroke="rgba(236, 243, 239, 0.45)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="rgba(236, 243, 239, 0.45)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            unit="t"
          />
          <Tooltip content={<ForecastTooltip />} />
          <Area
            type="monotone"
            dataKey="baseline"
            name="Baseline"
            stroke="#64748b"
            strokeDasharray="4 4"
            strokeWidth={2}
            fill="transparent"
          />
          <Area
            type="monotone"
            dataKey="projected"
            name="Projected"
            stroke="#10b981"
            strokeWidth={2.5}
            fill="url(#projGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
