"use client";

import React, { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Layers, TrendingUp } from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, SkeletonBlock, cn, useIsMounted } from "@/components/ui/Primitives";

type ChartMode = "stacked" | "grouped" | "trend";

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: {
    month: string;
    total: number;
    previousYearTotal: number;
    comparisonAvailable: boolean;
  };
}

function EmissionsTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="min-w-[200px] rounded-xl border border-emerald-500/30 bg-[#08120e]/95 p-3 shadow-2xl backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between border-b border-emerald-500/15 pb-1.5">
        <span className="text-xs font-semibold text-white">{label}</span>
        {row && (
          <span className="font-mono text-[11px] font-semibold tabular-nums text-emerald-300">
            {row.total} tCO2e
          </span>
        )}
      </div>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div
            key={entry.dataKey ?? entry.name}
            className="flex items-center justify-between gap-4 text-[11px]"
          >
            <span className="flex items-center gap-1.5 text-emerald-100/80">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color ?? "#10b981" }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium tabular-nums text-white">
              {entry.value} t
            </span>
          </div>
        ))}
      </div>
      {row?.comparisonAvailable && (
        <div className="mt-2 border-t border-emerald-500/15 pt-1.5 text-[10px] text-emerald-100/55">
          Prior comparison: <span className="font-mono tabular-nums">{row.previousYearTotal} tCO2e</span>
        </div>
      )}
    </div>
  );
}

export function MonthlyEmissionsChart() {
  const { monthlySeries, currentPeriod, isTransitioning } = useEcoTracker();
  const mounted = useIsMounted();
  const [mode, setMode] = useState<ChartMode>("stacked");
  const [visibleScopes, setVisibleScopes] = useState({
    scope1: true,
    scope2: true,
    scope3: true,
  });

  const toggleScope = (key: keyof typeof visibleScopes) => {
    setVisibleScopes((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (!next.scope1 && !next.scope2 && !next.scope3) return prev;
      return next;
    });
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-emerald-500/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Monthly Emissions &amp; Scope Comparison
          </h2>
          <p className="mt-0.5 text-xs text-emerald-100/60">
            {currentPeriod.label} &middot; Unit: metric tonnes CO2e (tCO2e)
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex rounded-xl border border-emerald-500/20 bg-[#070f0c] p-1">
          <button
            type="button"
            onClick={() => setMode("stacked")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
              mode === "stacked"
                ? "bg-emerald-500/20 text-emerald-200 shadow-sm"
                : "text-emerald-100/60 hover:text-emerald-100"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            Stacked
          </button>
          <button
            type="button"
            onClick={() => setMode("grouped")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
              mode === "grouped"
                ? "bg-emerald-500/20 text-emerald-200 shadow-sm"
                : "text-emerald-100/60 hover:text-emerald-100"
            )}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Compare
          </button>
          <button
            type="button"
            onClick={() => setMode("trend")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition",
              mode === "trend"
                ? "bg-emerald-500/20 text-emerald-200 shadow-sm"
                : "text-emerald-100/60 hover:text-emerald-100"
            )}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Trend
          </button>
        </div>
      </div>

      {/* Interactive Scope Legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              key: "scope1" as const,
              label: "Scope 1 (Direct)",
              color: "#f59e0b",
            },
            {
              key: "scope2" as const,
              label: "Scope 2 (Power)",
              color: "#10b981",
            },
            {
              key: "scope3" as const,
              label: "Scope 3 (Value Chain)",
              color: "#2dd4bf",
            },
          ].map((item) => {
            const active = visibleScopes[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleScope(item.key)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition",
                  active
                    ? "border-emerald-500/25 bg-[#0e1b16] text-emerald-50"
                    : "border-white/10 bg-transparent text-emerald-100/35 opacity-60"
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-emerald-100/45">
          Click legend pills to isolate scopes
        </span>
      </div>

      {/* Chart Area */}
      <div className="mt-5 h-[310px] w-full">
        {!mounted || isTransitioning ? (
          <SkeletonBlock className="h-full w-full" />
        ) : mode === "trend" ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={monthlySeries}
              margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(52, 211, 153, 0.1)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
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
              <Tooltip content={<EmissionsTooltip />} />
              {visibleScopes.scope1 && (
                <Line
                  type="monotone"
                  dataKey="scope1"
                  name="Scope 1"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#f59e0b" }}
                  activeDot={{ r: 5 }}
                />
              )}
              {visibleScopes.scope2 && (
                <Line
                  type="monotone"
                  dataKey="scope2"
                  name="Scope 2"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#10b981" }}
                  activeDot={{ r: 5 }}
                />
              )}
              {visibleScopes.scope3 && (
                <Line
                  type="monotone"
                  dataKey="scope3"
                  name="Scope 3"
                  stroke="#2dd4bf"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#2dd4bf" }}
                  activeDot={{ r: 5 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlySeries}
              margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
              barGap={mode === "grouped" ? 4 : 0}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(52, 211, 153, 0.1)"
                vertical={false}
              />
              <XAxis
                dataKey="month"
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
              <Tooltip
                cursor={{ fill: "rgba(16, 185, 129, 0.06)" }}
                content={<EmissionsTooltip />}
              />
              {visibleScopes.scope1 && (
                <Bar
                  dataKey="scope1"
                  name="Scope 1"
                  stackId={mode === "stacked" ? "emissions" : undefined}
                  fill="#f59e0b"
                  radius={mode === "grouped" ? [5, 5, 0, 0] : [0, 0, 0, 0]}
                />
              )}
              {visibleScopes.scope2 && (
                <Bar
                  dataKey="scope2"
                  name="Scope 2"
                  stackId={mode === "stacked" ? "emissions" : undefined}
                  fill="#10b981"
                  radius={mode === "grouped" ? [5, 5, 0, 0] : [0, 0, 0, 0]}
                />
              )}
              {visibleScopes.scope3 && (
                <Bar
                  dataKey="scope3"
                  name="Scope 3"
                  stackId={mode === "stacked" ? "emissions" : undefined}
                  fill="#2dd4bf"
                  radius={[5, 5, 0, 0]}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
