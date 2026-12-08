"use client";

import React from "react";
import {
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  Info,
  Building,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";

export function DataConfidencePanel() {
  const { dataQuality } = useEcoTracker();

  const total = dataQuality.totalRecords;

  const officialCoverage =
    total > 0
      ? Math.round(
          ((dataQuality.officiallySourcedCount + dataQuality.orgDefinedCount) /
            total) *
            100
        )
      : 0;

  const highIssues = dataQuality.issues.filter(
    (issue) => issue.severity === "high"
  ).length;

  const issueCount = dataQuality.issues.length;

  return (
    <section className="rounded-2xl border border-emerald-500/15 bg-[#0b1511] p-5 shadow-lg shadow-black/10">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <h2 className="text-base font-semibold text-emerald-50">
              Data Confidence &amp; Quality
            </h2>
          </div>
          <p className="mt-1 text-xs text-emerald-100/50">
            Emission-factor coverage, verification state, and anomaly detection
          </p>
        </div>

        <span className="w-fit rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
          {total} activity records &middot; {dataQuality.verifiedCount} verified
        </span>
      </div>

      {total === 0 ? (
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-6 text-center">
          <Info className="mx-auto mb-2 h-6 w-6 text-emerald-400" />
          <p className="text-sm text-emerald-50">
            No activity records available
          </p>
          <p className="mt-1 text-xs text-emerald-100/45">
            Add activity data to view factor coverage and quality checks.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.06] p-4">
              <FileCheck2 className="mb-3 h-5 w-5 text-emerald-400" />
              <p className="text-2xl font-semibold tabular-nums text-emerald-50">
                {dataQuality.officiallySourcedCount}
              </p>
              <p className="mt-1 text-xs text-emerald-100/55">
                Officially sourced
              </p>
            </div>

            <div className="rounded-xl border border-indigo-400/15 bg-indigo-400/[0.05] p-4">
              <Building className="mb-3 h-5 w-5 text-indigo-300" />
              <p className="text-2xl font-semibold tabular-nums text-emerald-50">
                {dataQuality.orgDefinedCount}
              </p>
              <p className="mt-1 text-xs text-emerald-100/55">
                Organization-defined
              </p>
            </div>

            <div className="rounded-xl border border-amber-500/15 bg-amber-500/[0.05] p-4">
              <Info className="mb-3 h-5 w-5 text-amber-300" />
              <p className="text-2xl font-semibold tabular-nums text-emerald-50">
                {dataQuality.illustrativeCount}
              </p>
              <p className="mt-1 text-xs text-emerald-100/55">
                Illustrative factors
              </p>
            </div>

            <div className="rounded-xl border border-sky-500/15 bg-sky-500/[0.05] p-4">
              <ShieldCheck className="mb-3 h-5 w-5 text-sky-300" />
              <p className="text-2xl font-semibold tabular-nums text-emerald-50">
                {dataQuality.customFactorCount}
              </p>
              <p className="mt-1 text-xs text-emerald-100/55">
                Custom factors
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm text-emerald-50">
                Official / org-defined factor coverage
              </span>
              <span className="text-sm font-semibold tabular-nums text-emerald-300">
                {officialCoverage}%
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="Official factor coverage"
              aria-valuenow={officialCoverage}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                style={{ width: `${officialCoverage}%` }}
              />
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-emerald-100/40">
              Calculated as officially sourced and organization-defined records
              divided by all activity records in the selected reporting period.
            </p>
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-white/5 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle
                className={`h-5 w-5 ${
                  highIssues > 0 ? "text-amber-300" : "text-emerald-400"
                }`}
              />
              <div>
                <p className="text-sm font-medium text-emerald-50">
                  Data-quality flags
                </p>
                <p className="text-xs text-emerald-100/45">
                  {highIssues} high-severity &middot; {issueCount} total flags
                </p>
              </div>
            </div>

            <span
              className={`w-fit rounded-lg px-3 py-1.5 text-xs font-medium ${
                highIssues > 0
                  ? "border border-amber-400/20 bg-amber-400/10 text-amber-200"
                  : "border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
              }`}
            >
              {highIssues > 0 ? "Review required" : "No high-severity flags"}
            </span>
          </div>
        </>
      )}

      <p className="mt-4 text-[10px] leading-relaxed text-emerald-100/35">
        Factor classifications reflect the metadata recorded for each activity.
        They do not independently verify a source or certify an emissions
        inventory.
      </p>
    </section>
  );
}
