"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, DemoBanner, ScopeBadge } from "@/components/ui/Primitives";
import { buildActivitiesCsv, formatNumberIN } from "@/lib/calculations";

interface ReportTemplate {
  id: string;
  title: string;
  framework: string;
  description: string;
  coverage: string;
  status: string;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: "brsr-core",
    title: "BRSR Core Principle 6 Working Pack (Demo)",
    framework: "SEBI BRSR Core · Illustrative Template",
    description:
      "Aggregated Scope 1 & Scope 2 emissions, energy intensity per ₹ Cr turnover, and output intensity metrics formatted for internal review.",
    coverage: "Scope 1, Scope 2 & Intensity Ratios",
    status: "Ready for Preview",
  },
  {
    id: "ghg-inventory",
    title: "Corporate GHG Inventory Ledger (Scope 1–3)",
    framework: "GHG Protocol Corporate Standard · Illustrative",
    description:
      "Complete plant-level activity breakdown across electricity, stationary diesel, natural gas, freight, travel, and industrial waste.",
    coverage: "All 3 Scopes & 7 Activity Categories",
    status: "Ready for Export",
  },
  {
    id: "ccts-readiness",
    title: "Indian CCTS Readiness & Abatement Summary",
    framework: "Carbon Credit Trading Scheme · Demo Pack",
    description:
      "Baseline intensity tracking against active energy efficiency and renewable wheeling projects in the Reduction Planner.",
    coverage: "Baseline Intensity & Abatement Pipeline",
    status: "Ready for Preview",
  },
];

export default function ReportsPage() {
  const {
    currentOrganization,
    currentPeriod,
    kpi,
    categoryBreakdown,
    periodActivities,
    orgInitiatives,
    showToast,
  } = useEcoTracker();

  const [previewReport, setPreviewReport] = useState<ReportTemplate | null>(
    null
  );

  const handleDownloadCsv = () => {
    const csv = buildActivitiesCsv(periodActivities);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecotracker-inventory-${currentOrganization.id}-${currentPeriod.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(
      "Inventory CSV downloaded",
      `${periodActivities.length} records exported.`
    );
  };

  const handleDownloadJson = () => {
    const payload = {
      disclaimer:
        "Illustrative Demo Report — Not certified for statutory regulatory filing without verified emission factors.",
      generatedAt: new Date().toISOString(),
      organization: currentOrganization,
      reportingPeriod: currentPeriod,
      kpiSummary: kpi,
      categoryBreakdown,
      reductionInitiatives: orgInitiatives,
      recordCount: periodActivities.length,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecotracker-summary-${currentOrganization.id}-${currentPeriod.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("JSON summary downloaded");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      {/* Export Action Strip */}
      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Inventory Snapshot · {currentOrganization.name}
          </h2>
          <p className="text-xs text-emerald-100/60">
            {currentPeriod.label} ({currentPeriod.dateRangeLabel}) &middot;{" "}
            {periodActivities.length} activity entries
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0a1510] px-3.5 py-2 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/50 hover:text-white"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0a1510] px-3.5 py-2 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/50 hover:text-white"
          >
            <FileJson className="h-3.5 w-3.5 text-teal-300" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </button>
        </div>
      </Card>

      {/* Report Pack Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {REPORT_TEMPLATES.map((tpl) => (
          <Card
            key={tpl.id}
            className="flex flex-col justify-between p-5 hover:border-emerald-400/30"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                  <ShieldCheck className="h-3 w-3" />
                  {tpl.status}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-white">
                {tpl.title}
              </h3>
              <p className="mt-0.5 text-[11px] font-medium text-emerald-300/80">
                {tpl.framework}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/65">
                {tpl.description}
              </p>
              <p className="mt-3 text-[11px] text-emerald-100/50">
                Coverage: <span className="text-emerald-100/80">{tpl.coverage}</span>
              </p>
            </div>

            <div className="no-print mt-4 flex items-center gap-2 border-t border-emerald-500/10 pt-3">
              <button
                type="button"
                onClick={() => setPreviewReport(tpl)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview Summary
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center justify-center rounded-xl border border-emerald-500/20 bg-[#08120e] p-2 text-emerald-200 hover:bg-emerald-500/15"
                title="Download underlying CSV"
                aria-label={`Download CSV for ${tpl.title}`}
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Live Executive Summary Table (Printable) */}
      <Card className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-emerald-500/15 pb-3">
          <div>
            <h3 className="text-base font-semibold text-white">
              Executive Emissions Statement ({currentPeriod.shortLabel})
            </h3>
            <p className="text-xs text-emerald-100/60">
              {currentOrganization.name} &middot; {currentOrganization.plantLocation}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {formatNumberIN(kpi.totalTco2e, 2)} tCO2e Total
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
            <p className="text-[11px] text-emerald-100/55">Scope 1</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-amber-300">
              {formatNumberIN(kpi.scope1Tco2e, 2)} tCO2e
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
            <p className="text-[11px] text-emerald-100/55">Scope 2</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-300">
              {formatNumberIN(kpi.scope2Tco2e, 2)} tCO2e
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
            <p className="text-[11px] text-emerald-100/55">Scope 3</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-teal-300">
              {formatNumberIN(kpi.scope3Tco2e, 2)} tCO2e
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
            <p className="text-[11px] text-emerald-100/55">Output Intensity</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-white">
              {kpi.intensityPerTonne} t/t
            </p>
          </div>
        </div>
      </Card>

      {/* Preview Modal */}
      {previewReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-emerald-500/25 bg-[#0a1310] p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-emerald-500/15 pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  {previewReport.framework}
                </span>
                <h3 className="mt-1 text-lg font-semibold text-white">
                  {previewReport.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReport(null)}
                className="rounded-lg p-1 text-emerald-100/60 hover:bg-emerald-500/10"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-amber-200">
                Illustrative Demo Preview: Figures below aggregate your active
                demo dataset using non-certified reference multipliers.
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-emerald-500/15 bg-[#07100c] p-4">
                <div>
                  <span className="text-emerald-100/50">Entity</span>
                  <p className="font-semibold text-white">
                    {currentOrganization.name}
                  </p>
                </div>
                <div>
                  <span className="text-emerald-100/50">Reporting Window</span>
                  <p className="font-semibold text-white">
                    {currentPeriod.label}
                  </p>
                </div>
                <div>
                  <span className="text-emerald-100/50">Total Inventory</span>
                  <p className="font-mono font-semibold text-emerald-300">
                    {formatNumberIN(kpi.totalTco2e, 2)} tCO2e
                  </p>
                </div>
                <div>
                  <span className="text-emerald-100/50">Revenue Intensity</span>
                  <p className="font-mono font-semibold text-white">
                    {kpi.intensityPerCr} tCO2e / ₹ Cr
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-emerald-100">
                  Category Breakdown Included
                </p>
                <div className="divide-y divide-emerald-500/10 rounded-xl border border-emerald-500/15 bg-[#07100c]">
                  {categoryBreakdown.map((c) => (
                    <div
                      key={c.category}
                      className="flex items-center justify-between px-4 py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-white">{c.category}</span>
                        <ScopeBadge scope={c.scope} />
                      </div>
                      <span className="font-mono tabular-nums text-emerald-300">
                        {formatNumberIN(c.tco2e, 2)} tCO2e ({c.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewReport(null)}
                  className="rounded-xl border border-emerald-500/20 px-4 py-2 text-xs text-emerald-100/80 hover:bg-emerald-500/10"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Pack
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
