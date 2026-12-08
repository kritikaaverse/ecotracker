"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  ClipboardList,
  Edit3,
  Plus,
  Trash2,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import {
  Card,
  EmptyState,
  ScopeBadge,
  SkeletonBlock,
  VerificationBadge,
} from "@/components/ui/Primitives";
import type { ActivityRecord } from "@/types/ecotracker";

export function RecentActivitiesTable({
  activities,
  title = "Recent Activity Records",
  subtitle = "Latest illustrative & custom plant activity logs",
  showActions = false,
  limit,
}: {
  activities: ActivityRecord[];
  title?: string;
  subtitle?: string;
  showActions?: boolean;
  limit?: number;
}) {
  const {
    isTransitioning,
    can,
    isDemoMode,
    openAddActivityModal,
    openEditActivityModal,
    openCalculationModal,
    deleteActivity,
  } = useEcoTracker();

  const canCreate = can("activity:create");
  const canUpdate = can("activity:update");
  const canDelete = can("activity:delete");

  const displayed = limit ? activities.slice(0, limit) : activities;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-2 border-b border-emerald-500/15 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <p className="text-xs text-emerald-100/60">{subtitle}</p>
        </div>
        {limit && !isDemoMode && (
          <Link
            href="/activities"
            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 transition hover:text-emerald-200"
          >
            View all {activities.length} records
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {isTransitioning ? (
        <div className="space-y-3 p-5">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonBlock key={i} className="h-11 w-full" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<ClipboardList className="h-5 w-5" />}
            title="No activity records match this view"
            description="Log a new utility meter reading, fuel receipt, or logistics dispatch to see live CO2e totals."
            action={
              canCreate ? (
                <button
                  type="button"
                  onClick={() => openAddActivityModal()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Activity
                </button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase tracking-wider text-emerald-100/55">
                <th className="px-5 py-3">Activity</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Scope &amp; Status</th>
                <th className="px-4 py-3 text-right">Quantity</th>
                <th className="px-4 py-3 text-right">CO2e Emissions</th>
                <th className="px-4 py-3 text-right">Date</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {displayed.map((act) => (
                <tr
                  key={act.id}
                  className="transition-colors hover:bg-emerald-500/[0.04]"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-emerald-50">{act.name}</p>
                    <p className="text-[11px] text-emerald-100/50">
                      {act.facility} &middot;{" "}
                      <span className="text-emerald-300/75">
                        {act.sourceLabel}
                      </span>
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-emerald-100/80">
                    {act.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ScopeBadge scope={act.scope} />
                      <VerificationBadge status={act.verificationStatus} />
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-emerald-100/85">
                    {act.quantity.toLocaleString("en-IN")} {act.unit}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                    <span className="font-semibold text-emerald-300">
                      {(act.co2eKg / 1000).toFixed(2)} tCO2e
                    </span>
                    <span className="block text-[10px] text-emerald-100/45">
                      {act.co2eKg.toLocaleString("en-IN")} kg
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono tabular-nums text-emerald-100/65">
                    {act.date}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openCalculationModal(act)}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[11px] font-medium text-emerald-200 transition hover:bg-emerald-500/20"
                        title="View calculation details"
                        aria-label={`View calculation for ${act.name}`}
                      >
                        <Calculator className="h-3 w-3" />
                        <span className="hidden sm:inline">
                          View Calculation
                        </span>
                      </button>
                      {showActions && canUpdate && (
                        <button
                          type="button"
                          onClick={() => openEditActivityModal(act)}
                          className="rounded-lg p-1.5 text-emerald-200/70 transition hover:bg-emerald-500/15 hover:text-emerald-200"
                          title="Edit activity"
                          aria-label={`Edit ${act.name}`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {showActions && canDelete && (
                        <button
                          type="button"
                          onClick={() => void deleteActivity(act.id)}
                          className="rounded-lg p-1.5 text-rose-300/70 transition hover:bg-rose-500/15 hover:text-rose-300"
                          title="Delete activity"
                          aria-label={`Delete ${act.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
