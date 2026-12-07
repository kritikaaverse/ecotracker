"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Compass,
  X,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { cn } from "@/components/ui/Primitives";

interface DemoStep {
  title: string;
  route: string;
  summary: string;
  tip: string;
  opensCalc?: boolean;
}

const DEMO_STEPS: DemoStep[] = [
  {
    title: "1. Understanding the Dashboard",
    route: "/",
    summary:
      "Review EcoForge Manufacturing Demo Pvt. Ltd.'s total CO2e footprint across Scope 1 (Direct Fuels), Scope 2 (Grid Electricity), and Scope 3 (Value Chain) with period-over-period comparisons.",
    tip: "Try switching Chart modes (Stacked / Compare / Trend) or changing the Reporting Period in the top header.",
  },
  {
    title: "2. Inspecting an Emission Record",
    route: "/activities",
    summary:
      "Every plant meter reading, fuel receipt, and dispatch is tracked in the Activity Ledger with scope/category filters, search, Data Quality diagnostics, and a lightweight audit trail.",
    tip: "Click the Data Quality & Audit Trail tab to see flagged missing notes, outliers, and responsible users.",
  },
  {
    title: "3. Understanding Its Calculation",
    route: "/activities",
    summary:
      "EcoTracker separates officially sourced factors (Tier A), illustrative demo multipliers (Tier B), and user-provided custom factors (Tier C) so calculations remain transparent.",
    tip: "Click 'Inspect Sample Calculation' below or 'View Calculation' on any row to inspect the exact formula and provenance.",
    opensCalc: true,
  },
  {
    title: "4. Finding the Biggest Emission Hotspot",
    route: "/insights",
    summary:
      "Deterministic variance and share rules surface the highest-impact drivers—such as Grid Electricity share and Captive DG Diesel spikes above your configured threshold.",
    tip: "Adjust the Spike Threshold slider on Insights to see how anomaly detection responds deterministically.",
  },
  {
    title: "5. Running a Reduction Scenario",
    route: "/planner",
    summary:
      "Use the What-If Sustainability Simulator to adjust Electricity, Diesel, Business Travel, Waste, and Renewable Electricity adoption percentages and see Scope-wise before/after estimates.",
    tip: "All scenario calculations update deterministically from logged plant data without fabricated financial claims.",
  },
  {
    title: "6. Generating an Executive Report",
    route: "/reports",
    summary:
      "Review the Executive Carbon & Operations Report—including Scope breakdowns, monthly comparison, hotspots, reduction priorities, and methodology—and export as CSV, JSON, or Print PDF.",
    tip: "Exports always match the currently selected organization and reporting period.",
  },
];

export function GuidedDemoOverlay() {
  const router = useRouter();
  const {
    isGuidedDemoOpen,
    guidedDemoStep,
    setGuidedDemoStep,
    exitGuidedDemo,
    periodActivities,
    openCalculationModal,
    closeCalculationModal,
  } = useEcoTracker();

  if (!isGuidedDemoOpen) return null;

  const current = DEMO_STEPS[guidedDemoStep] ?? DEMO_STEPS[0];
  const isFirst = guidedDemoStep === 0;
  const isLast = guidedDemoStep === DEMO_STEPS.length - 1;

  const goToStep = (nextIdx: number) => {
    const target = DEMO_STEPS[nextIdx];
    if (!target) return;
    closeCalculationModal();
    setGuidedDemoStep(nextIdx);
    router.push(target.route);
  };

  const handleInspectSample = () => {
    const sample = periodActivities[0];
    if (sample) {
      openCalculationModal(sample);
    }
  };

  return (
    <aside
      aria-label="Guided Judge Demo"
      className="no-print fixed bottom-5 left-5 z-40 w-[calc(100vw-2.5rem)] max-w-md rounded-2xl border border-emerald-400/35 bg-[#091510]/95 p-5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
            <Compass className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
              Guided Demo &middot; Step {guidedDemoStep + 1} of{" "}
              {DEMO_STEPS.length}
            </p>
            <h3 className="text-sm font-semibold text-white">
              {current.title}
            </h3>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            closeCalculationModal();
            exitGuidedDemo();
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/20 px-2 py-1 text-[11px] text-emerald-100/75 hover:bg-emerald-500/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
          Exit Demo
        </button>
      </div>

      {/* Step Progress Dots */}
      <div className="mt-3 flex gap-1.5">
        {DEMO_STEPS.map((s, idx) => (
          <button
            key={s.title}
            type="button"
            onClick={() => goToStep(idx)}
            aria-label={`Go to step ${idx + 1}`}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-all",
              idx === guidedDemoStep
                ? "bg-emerald-400"
                : idx < guidedDemoStep
                  ? "bg-emerald-600/70"
                  : "bg-emerald-950"
            )}
          />
        ))}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
        {current.summary}
      </p>

      <p className="mt-2 rounded-xl border border-emerald-500/15 bg-[#060e0a] px-3 py-2 text-[11px] text-emerald-200/80">
        <strong className="text-emerald-300">Tip:</strong> {current.tip}
      </p>

      {current.opensCalc && periodActivities[0] && (
        <button
          type="button"
          onClick={handleInspectSample}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/25"
        >
          <Calculator className="h-3.5 w-3.5" />
          Inspect Sample Calculation
        </button>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-emerald-500/15 pt-3">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => goToStep(guidedDemoStep - 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-100/80 transition hover:bg-emerald-500/10 disabled:opacity-35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Previous
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={() => {
              closeCalculationModal();
              exitGuidedDemo();
            }}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            Finish Demo
          </button>
        ) : (
          <button
            type="button"
            onClick={() => goToStep(guidedDemoStep + 1)}
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </aside>
  );
}
