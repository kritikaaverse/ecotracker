"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Fuel,
  Plane,
  Plus,
  Trash2,
  Zap,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, ScopeBadge, SkeletonBlock, cn } from "@/components/ui/Primitives";
import { formatNumberIN } from "@/lib/calculations";
import { HotspotKey } from "@/types/ecotracker";

const HOTSPOT_ICONS: Record<
  HotspotKey,
  React.ComponentType<{ className?: string }>
> = {
  Electricity: Zap,
  Diesel: Fuel,
  "Business Travel": Plane,
  "Waste Generation": Trash2,
};

export function HotspotsGrid() {
  const { hotspots, isTransitioning, openAddActivityModal, can, isDemoMode } =
    useEcoTracker();
  const canCreate = can("activity:create");

  return (
    <section aria-label="Emission Hotspots">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Emission Hotspots
          </h2>
          <p className="text-xs text-emerald-100/60">
            Core industrial energy, fuel, travel &amp; waste drivers requiring focus
          </p>
        </div>
        {!isDemoMode && (
          <Link
            href="/insights"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 transition hover:text-emerald-200"
          >
            View diagnostics
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {isTransitioning ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonBlock key={i} className="h-[176px] w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {hotspots.map((spot) => {
            const Icon = HOTSPOT_ICONS[spot.key];
            const isDown = spot.deltaPct <= 0;

            return (
              <Card
                key={spot.key}
                className="flex flex-col justify-between p-4 hover:border-emerald-400/30"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          {spot.title}
                        </h3>
                        <ScopeBadge scope={spot.scope} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="font-mono text-xl font-semibold tabular-nums text-white">
                        {formatNumberIN(spot.tco2e, 1)}
                      </span>
                      <span className="ml-1 text-[11px] text-emerald-100/60">
                        tCO2e
                      </span>
                    </div>
                    {spot.comparisonAvailable ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums",
                          isDown
                            ? "bg-emerald-500/12 text-emerald-300"
                            : "bg-rose-500/12 text-rose-300"
                        )}
                      >
                        {isDown ? (
                          <ArrowDownRight className="h-3 w-3" />
                        ) : (
                          <ArrowUpRight className="h-3 w-3" />
                        )}
                        {spot.deltaPct > 0
                          ? `+${spot.deltaPct}%`
                          : `${spot.deltaPct}%`}
                      </span>
                    ) : (
                      <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-emerald-100/50">
                        No comparison
                      </span>
                    )}
                  </div>

                  <p className="mt-2 font-mono text-[11px] tabular-nums text-emerald-200/75">
                    {spot.totalQuantity.toLocaleString("en-IN")} {spot.unit}{" "}
                    <span className="text-emerald-100/45">
                      &middot; {spot.sharePct}% share
                    </span>
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-emerald-100/55">
                    {spot.driverNote}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-emerald-500/10 pt-3">
                  {!isDemoMode ? (
                    <Link
                      href={`/activities?category=${encodeURIComponent(spot.key)}`}
                      className="text-[11px] font-medium text-emerald-300 hover:text-emerald-200"
                    >
                      Inspect logs
                    </Link>
                  ) : (
                    <span className="text-[11px] text-emerald-100/45">
                      {spot.severity} driver
                    </span>
                  )}
                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => openAddActivityModal(spot.key)}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/20"
                    >
                      <Plus className="h-3 w-3" />
                      Log
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
