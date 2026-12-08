"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck2,
  Globe,
  ShieldAlert,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import {
  ScopeBadge,
  VerificationBadge,
  cn,
} from "@/components/ui/Primitives";
import { buildCalculationFormula } from "@/lib/calculations";
import type { FactorTier, VerificationStatus } from "@/types/ecotracker";

const TIER_META: Record<
  FactorTier,
  { label: string; badgeClass: string; note: string }
> = {
  officially_sourced: {
    label: "A. Officially Sourced Reference Factor",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
    note: "User-cited official reference factor (verify citation during formal audit).",
  },
  org_defined: {
    label: "D. Organization-Defined Emission Factor",
    badgeClass: "border-sky-400/40 bg-sky-400/15 text-sky-200",
    note: "Versioned emission factor governed at the organization catalog level.",
  },
  illustrative: {
    label: "B. Illustrative Demo Multiplier",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    note: "Synthetic demo multiplier for workflow illustration — NOT a certified regulatory factor.",
  },
  custom: {
    label: "C. User-Provided Custom Factor",
    badgeClass: "border-teal-400/40 bg-teal-400/15 text-teal-200",
    note: "Custom emission factor supplied by the plant operator.",
  },
};

export function CalculationDetailModal() {
  const {
    inspectingActivity,
    closeCalculationModal,
    can,
    verifyActivity,
  } = useEcoTracker();
  const [verificationNote, setVerificationNote] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  if (!inspectingActivity) return null;

  const tier =
    TIER_META[inspectingActivity.factorTier] ?? TIER_META.illustrative;
  const formula = buildCalculationFormula(inspectingActivity);
  const canVerify = can("activity:verify");

  const handleStatusChange = async (status: VerificationStatus) => {
    setUpdatingStatus(true);
    try {
      await verifyActivity(
        inspectingActivity.id,
        status,
        verificationNote.trim() || null
      );
      closeCalculationModal();
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calc-detail-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-500/25 bg-[#0a1310] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-emerald-500/15 bg-[#0a1310]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-400" />
              <h2
                id="calc-detail-title"
                className="text-base font-semibold text-white"
              >
                Emission Calculation Breakdown
              </h2>
              <ScopeBadge scope={inspectingActivity.scope} />
              <VerificationBadge status={inspectingActivity.verificationStatus} />
            </div>
            <p className="mt-1 text-xs text-emerald-100/65">
              {inspectingActivity.name} &middot; {inspectingActivity.facility}
            </p>
          </div>
          <button
            type="button"
            onClick={closeCalculationModal}
            className="rounded-lg p-1.5 text-emerald-100/60 hover:bg-emerald-500/10 hover:text-white"
            aria-label="Close calculation detail"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-xs">
          {/* Factor Classification Banner */}
          <div className="rounded-xl border border-emerald-500/20 bg-[#07100c] p-3.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                tier.badgeClass
              )}
            >
              {inspectingActivity.factorTier === "illustrative" ? (
                <ShieldAlert className="h-3 w-3" />
              ) : (
                <FileCheck2 className="h-3 w-3" />
              )}
              {tier.label}
            </span>
            <p className="mt-2 text-[11px] leading-relaxed text-emerald-100/70">
              {tier.note}
            </p>
          </div>

          {/* Core Parameters Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
              <p className="text-[11px] text-emerald-100/55">
                Activity Quantity &amp; Unit
              </p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-white">
                {inspectingActivity.quantity.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-emerald-200/75">
                  {inspectingActivity.unit}
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
              <p className="text-[11px] text-emerald-100/55">
                Emission Factor &amp; Version
              </p>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums text-emerald-300">
                {inspectingActivity.emissionFactorValue.toLocaleString("en-IN", {
                  maximumFractionDigits: 4,
                })}{" "}
                <span className="text-xs font-normal text-emerald-200/75">
                  {inspectingActivity.factorUnit}
                </span>
              </p>
              {inspectingActivity.factorVersion && (
                <p className="mt-0.5 font-mono text-[10px] text-emerald-100/45">
                  Version: {inspectingActivity.factorVersion}
                </p>
              )}
            </div>
          </div>

          {/* Provenance Details */}
          <div className="divide-y divide-emerald-500/10 rounded-xl border border-emerald-500/15 bg-[#08120e]">
            <div className="flex items-start justify-between gap-4 px-4 py-3">
              <span className="flex items-center gap-1.5 text-emerald-100/60">
                <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                Factor Source
              </span>
              <span className="text-right font-medium text-emerald-50">
                {inspectingActivity.factorSource}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="flex items-center gap-1.5 text-emerald-100/60">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                Reporting Year / Effective
              </span>
              <span className="font-mono text-emerald-50">
                {inspectingActivity.factorYear}
                {inspectingActivity.factorEffectiveFrom
                  ? ` (from ${inspectingActivity.factorEffectiveFrom})`
                  : ""}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="flex items-center gap-1.5 text-emerald-100/60">
                <Globe className="h-3.5 w-3.5 text-emerald-400" />
                Geographic Applicability
              </span>
              <span className="text-emerald-50">
                {inspectingActivity.geographicApplicability}
              </span>
            </div>
          </div>

          {/* Calculation Formula & Final Result */}
          <div className="rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/12 to-[#07110d] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              Immutable Calculation Snapshot
            </p>
            <p className="mt-1.5 rounded-lg bg-[#060b09]/80 px-3 py-2 font-mono text-xs tabular-nums text-emerald-100">
              {formula}
            </p>

            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-xs text-emerald-100/75">
                Final CO2e Result
              </span>
              <div className="text-right font-mono tabular-nums">
                <span className="text-lg font-bold text-emerald-300">
                  {(inspectingActivity.co2eKg / 1000).toFixed(3)} tCO2e
                </span>
                <span className="block text-[11px] text-emerald-100/55">
                  ({inspectingActivity.co2eKg.toLocaleString("en-IN")} kgCO2e)
                </span>
              </div>
            </div>
          </div>

          {/* Verification Controls (OWNER / ADMIN only) */}
          {canVerify && (
            <div className="space-y-2.5 rounded-xl border border-emerald-500/20 bg-[#08120e] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                Data Verification Review
              </p>
              <input
                type="text"
                value={verificationNote}
                onChange={(e) => setVerificationNote(e.target.value)}
                placeholder="Optional reviewer note (e.g., Matched utility invoice #442)..."
                className="w-full rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-1.5 text-xs text-white placeholder:text-emerald-100/35 focus:border-emerald-400 focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => void handleStatusChange("Verified")}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/30 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Verified
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => void handleStatusChange("Under review")}
                  className="inline-flex items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-400/15 px-3 py-1.5 text-[11px] font-semibold text-sky-200 hover:bg-sky-400/25 disabled:opacity-50"
                >
                  <Clock className="h-3.5 w-3.5" />
                  Under Review
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => void handleStatusChange("Rejected")}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25 disabled:opacity-50"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Reject
                </button>
              </div>
            </div>
          )}

          {/* Audit & Verification Trail */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/10 bg-[#070f0c] px-4 py-2.5 text-[11px] text-emerald-100/60">
            <span className="inline-flex items-center gap-1.5">
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              {inspectingActivity.audit.lastAction} by{" "}
              <strong className="text-emerald-100">
                {inspectingActivity.audit.responsibleUser}
              </strong>
              {inspectingActivity.verifiedBy
                ? ` · Reviewed by ${inspectingActivity.verifiedBy}`
                : ""}
            </span>
            <span className="font-mono tabular-nums">
              Created: {inspectingActivity.audit.createdAt} &middot; Updated:{" "}
              {inspectingActivity.audit.updatedAt}
            </span>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={closeCalculationModal}
              className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
