"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, FileSpreadsheet, Lightbulb, PlusCircle } from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card } from "@/components/ui/Primitives";

export function QuickActions() {
  const { openAddActivityModal, can } = useEcoTracker();
  const canCreate = can("activity:create");

  return (
    <section aria-label="Quick Actions">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">Quick Actions</h2>
        <span className="text-xs text-emerald-100/50">
          Direct operational workflows
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {canCreate ? (
          <button
            type="button"
            onClick={() => openAddActivityModal()}
            className="group text-left"
          >
            <Card className="flex h-full items-center justify-between gap-4 border-emerald-500/25 bg-gradient-to-br from-emerald-500/15 via-[#0d1914] to-[#09110e] p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-emerald-400/50">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-emerald-950 shadow-[0_0_20px_-4px_rgba(16,185,129,0.8)]">
                  <PlusCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Add Activity</p>
                  <p className="text-xs text-emerald-100/65">
                    Log electricity, diesel, travel or waste data
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Card>
          </button>
        ) : (
          <Link href="/activities" className="group">
            <Card className="flex h-full items-center justify-between gap-4 p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-emerald-400/35">
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                  <PlusCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Activity Ledger</p>
                  <p className="text-xs text-emerald-100/65">
                    Inspect verified records &amp; calculation formulas
                  </p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-300/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
            </Card>
          </Link>
        )}

        <Link href="/reports" className="group">
          <Card className="flex h-full items-center justify-between gap-4 p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-emerald-400/35">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">View Reports</p>
                <p className="text-xs text-emerald-100/65">
                  Export BRSR demo summaries &amp; CSV inventories
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-300/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300" />
          </Card>
        </Link>

        <Link href="/insights" className="group">
          <Card className="flex h-full items-center justify-between gap-4 p-4 transition-all group-hover:-translate-y-0.5 group-hover:border-emerald-400/35">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                <Lightbulb className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Explore Insights
                </p>
                <p className="text-xs text-emerald-100/65">
                  Review deterministic spikes &amp; hotspot drivers
                </p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-teal-300/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-300" />
          </Card>
        </Link>
      </div>
    </section>
  );
}
