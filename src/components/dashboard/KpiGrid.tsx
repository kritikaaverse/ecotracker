"use client";

import React from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Flame,
  Gauge,
  Globe2,
  Zap,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, SkeletonBlock, cn } from "@/components/ui/Primitives";
import { formatNumberIN } from "@/lib/calculations";

export function KpiGrid() {
  const { kpi, currentPeriod, isTransitioning, settings } = useEcoTracker();

  if (isTransitioning) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((idx) => (
          <SkeletonBlock key={idx} className="h-[152px] w-full" />
        ))}
      </div>
    );
  }

  const useKg = settings.defaultUnitSystem === "kilograms";
  const formatEmission = (tco2e: number) =>
    useKg ? `${Math.round(tco2e * 1000).toLocaleString("en-IN")}` : formatNumberIN(tco2e, 1);
  const unitLabel = useKg ? "kgCO2e" : "tCO2e";

  const shareOfTotal = (part: number) =>
    kpi.totalTco2e > 0 ? ((part / kpi.totalTco2e) * 100).toFixed(1) : "0.0";

  const cards = [
    {
      title: "Total CO2e Emissions",
      value: formatEmission(kpi.totalTco2e),
      unit: unitLabel,
      delta: kpi.totalDeltaPct,
      comparisonAvailable: kpi.hasComparison,
      sublabel: `${currentPeriod.comparisonLabel} · ${kpi.intensityPerTonne} tCO2e/t output`,
      icon: Gauge,
      accentClass: "text-emerald-300 bg-emerald-500/15 border-emerald-500/30",
      barColor: "bg-emerald-400",
      sharePct: 100,
    },
    {
      title: "Scope 1 · Direct",
      value: formatEmission(kpi.scope1Tco2e),
      unit: unitLabel,
      delta: kpi.scope1DeltaPct,
      comparisonAvailable: kpi.scope1ComparisonAvailable,
      sublabel: `${shareOfTotal(kpi.scope1Tco2e)}% of total · DG diesel & furnace PNG`,
      icon: Flame,
      accentClass: "text-amber-300 bg-amber-500/15 border-amber-500/30",
      barColor: "bg-amber-400",
      sharePct: Number(shareOfTotal(kpi.scope1Tco2e)),
    },
    {
      title: "Scope 2 · Purchased Power",
      value: formatEmission(kpi.scope2Tco2e),
      unit: unitLabel,
      delta: kpi.scope2DeltaPct,
      comparisonAvailable: kpi.scope2ComparisonAvailable,
      sublabel: `${shareOfTotal(kpi.scope2Tco2e)}% of total · Grid electricity kWh`,
      icon: Zap,
      accentClass: "text-emerald-300 bg-emerald-500/15 border-emerald-500/30",
      barColor: "bg-emerald-400",
      sharePct: Number(shareOfTotal(kpi.scope2Tco2e)),
    },
    {
      title: "Scope 3 · Value Chain",
      value: formatEmission(kpi.scope3Tco2e),
      unit: unitLabel,
      delta: kpi.scope3DeltaPct,
      comparisonAvailable: kpi.scope3ComparisonAvailable,
      sublabel: `${shareOfTotal(kpi.scope3Tco2e)}% of total · Freight, travel & waste`,
      icon: Globe2,
      accentClass: "text-teal-300 bg-teal-500/15 border-teal-500/30",
      barColor: "bg-teal-400",
      sharePct: Number(shareOfTotal(kpi.scope3Tco2e)),
    },
  ];

  return (
    <section aria-label="Key emissions metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isReduction = card.delta <= 0;
        return (
          <Card
            key={card.title}
            className="group relative overflow-hidden p-5 hover:border-emerald-400/30"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-medium text-emerald-100/70">
                {card.title}
              </span>
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                  card.accentClass
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-white sm:text-[28px]">
                {card.value}
              </span>
              <span className="text-xs font-medium text-emerald-200/60">
                {card.unit}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              {card.comparisonAvailable ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
                    isReduction
                      ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                      : "border-rose-500/30 bg-rose-500/12 text-rose-300"
                  )}
                >
                  {isReduction ? (
                    <ArrowDownRight className="h-3 w-3" />
                  ) : (
                    <ArrowUpRight className="h-3 w-3" />
                  )}
                  {card.delta > 0 ? `+${card.delta}%` : `${card.delta}%`}
                </span>
              ) : (
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-emerald-100/50">
                  Comparison unavailable
                </span>
              )}
              <span className="truncate text-[11px] text-emerald-100/55">
                {card.sublabel}
              </span>
            </div>

            <div className="mt-3.5 h-1 w-full overflow-hidden rounded-full bg-emerald-950/80">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  card.barColor
                )}
                style={{ width: `${Math.min(100, Math.max(4, card.sharePct))}%` }}
              />
            </div>
          </Card>
        );
      })}
    </section>
  );
}
