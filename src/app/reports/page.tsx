"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  FileJson,
  FileSpreadsheet,
  Flame,
  Info,
  Printer,
  ShieldCheck,
  Target,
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
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: "exec-summary",
    title: "Executive Carbon & Operations Report",
    framework: "EcoTracker Internal Management Pack (Demo)",
    description:
      "Full executive summary, Scope 1–3 breakdown, monthly comparison, major hotspots, reduction priorities, and methodology.",
    coverage: "Full Period Executive Statement",
  },
  {
    id: "brsr-working",
    title: "BRSR Core Principle 6 Working Sheet (Demo)",
    framework: "Illustrative Non-Certified Template",
    description:
      "Scope 1 & 2 totals, turnover intensity, and production output intensity formatted for internal review before external assurance.",
    coverage: "Scope 1, Scope 2 & Intensity Ratios",
  },
  {
    id: "ghg-ledger",
    title: "Activity-Level GHG Inventory Ledger",
    framework: "Activity & Factor Provenance Export (Demo)",
    description:
      "Line-by-line activity quantities, emission factors, source tiers (A/B/C), and lightweight audit trail metadata.",
    coverage: "All Logged Records & Audit Trail",
  },
];

export default function ReportsPage() {
  const {
    isDemoMode,
    currentOrganization,
    currentPeriod,
    kpi,
    categoryBreakdown,
    monthlySeries,
    hotspots,
    periodActivities,
    orgInitiatives,
    dataQuality,
    settings,
    showToast,
  } = useEcoTracker();

  const [previewReport, setPreviewReport] = useState<ReportTemplate | null>(
    null
  );

  const recommendedPriorities = useMemo(() => {
    const topSpots = [...hotspots].sort((a, b) => b.tco2e - a.tco2e).slice(0, 3);
    return topSpots.map((spot, idx) => {
      const matchingInit = orgInitiatives.find(
        (i) => i.category === (spot.key === "Electricity" ? "Electricity" : spot.key)
      );
      return {
        rank: idx + 1,
        hotspot: spot.title,
        scope: spot.scope,
        tco2e: spot.tco2e,
        sharePct: spot.sharePct,
        priorityAction: matchingInit
          ? `${matchingInit.title} (${matchingInit.status}, ${matchingInit.adoptionPct}% rollout)`
          : `Audit ${spot.title.toLowerCase()} metering and model abatement in Reduction Planner.`,
      };
    });
  }, [hotspots, orgInitiatives]);

  const handleDownloadCsv = async () => {
    if (!isDemoMode) {
      try {
        const res = await fetch(
          `/api/reports?periodId=${encodeURIComponent(currentPeriod.id)}&format=csv`,
          { credentials: "same-origin" }
        );
        if (!res.ok) {
          throw new Error(`Export failed with status ${res.status}`);
        }
        const csv = await res.text();
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `ecotracker-inventory-${currentOrganization.slug ?? currentOrganization.id}-${currentPeriod.id}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        showToast(
          "CSV inventory exported (server-verified)",
          `${periodActivities.length} records for ${currentOrganization.name}.`
        );
        return;
      } catch (err) {
        showToast(
          "CSV export failed",
          err instanceof Error ? err.message : "Unable to export CSV.",
          "warning"
        );
        return;
      }
    }

    const csv = buildActivitiesCsv(periodActivities);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecotracker-inventory-${currentOrganization.id}-${currentPeriod.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(
      "CSV inventory exported",
      `${periodActivities.length} records for ${currentOrganization.name}.`
    );
  };

  const handleDownloadJson = async () => {
    if (!isDemoMode) {
      try {
        const res = await fetch(
          `/api/reports?periodId=${encodeURIComponent(currentPeriod.id)}&format=json`,
          { credentials: "same-origin" }
        );
        if (!res.ok) {
          throw new Error(`Export failed with status ${res.status}`);
        }
        const envelope = (await res.json()) as { data?: unknown };
        const payload = envelope.data ?? envelope;
        const blob = new Blob([JSON.stringify(payload, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `ecotracker-executive-report-${currentOrganization.slug ?? currentOrganization.id}-${currentPeriod.id}.json`;
        link.click();
        URL.revokeObjectURL(url);
        showToast(
          "Executive JSON exported (server-verified)",
          `${currentOrganization.name} (${currentPeriod.shortLabel})`
        );
        return;
      } catch (err) {
        showToast(
          "JSON export failed",
          err instanceof Error ? err.message : "Unable to export JSON.",
          "warning"
        );
        return;
      }
    }

    const payload = {
      disclaimer:
        "Illustrative Demo Report — Not certified for statutory regulatory compliance or filing without externally verified emission factors.",
      generatedAt: new Date().toISOString(),
      preparedBy: {
        name: settings.auditorName,
        role: settings.auditorRole,
        email: settings.auditorEmail,
      },
      organization: currentOrganization,
      reportingPeriod: currentPeriod,
      executiveSummary: {
        totalTco2e: kpi.totalTco2e,
        scope1Tco2e: kpi.scope1Tco2e,
        scope2Tco2e: kpi.scope2Tco2e,
        scope3Tco2e: kpi.scope3Tco2e,
        periodOverPeriodDeltaPct: kpi.hasComparison ? kpi.totalDeltaPct : null,
        intensityPerTonne: kpi.intensityPerTonne,
        intensityPerCr: kpi.intensityPerCr,
      },
      topCategories: categoryBreakdown,
      monthlyComparison: monthlySeries.map((month) => ({ ...month, previousYearTotal: month.comparisonAvailable ? month.previousYearTotal : null })),
      majorHotspots: hotspots,
      recommendedReductionPriorities: recommendedPriorities,
      methodologyAndAssumptions: {
        factorClassificationCounts: {
          officiallySourced: dataQuality.officiallySourcedCount,
          orgDefined: dataQuality.orgDefinedCount,
          illustrativeDemo: dataQuality.illustrativeCount,
          userCustom: dataQuality.customFactorCount,
        },
        note: "Demo records use illustrative multipliers; operational boundaries follow equity/control demo assumptions for Indian SME manufacturing.",
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ecotracker-executive-report-${currentOrganization.id}-${currentPeriod.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(
      "Executive JSON exported",
      `${currentOrganization.name} (${currentPeriod.shortLabel})`
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <DemoBanner />
      </div>

      {/* Export Controls Bar */}
      <Card className="no-print flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Executive Report Generator &amp; Exports
          </h2>
          <p className="text-xs text-emerald-100/60">
            Active scope: {currentOrganization.name} &middot;{" "}
            {currentPeriod.label} ({periodActivities.length} records)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleDownloadCsv()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0a1510] px-3.5 py-2 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/50 hover:text-white"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadJson()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-[#0a1510] px-3.5 py-2 text-xs font-medium text-emerald-100 transition hover:border-emerald-400/50 hover:text-white"
          >
            <FileJson className="h-3.5 w-3.5 text-teal-300" />
            Download JSON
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

      {/* Printable Executive Report Document */}
      <Card className="space-y-6 p-6 sm:p-8 print:border-slate-300 print:bg-white print:text-slate-900">
        {/* Report Header & Executive Summary */}
        <div className="border-b border-emerald-500/15 pb-5 print:border-slate-300">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 print:border-slate-400 print:text-slate-700">
                <ShieldCheck className="h-3 w-3" />
                Illustrative Demo Executive Report (Non-Certified)
              </span>
              <h2 className="mt-2 text-xl font-semibold text-white print:text-slate-900">
                {currentOrganization.name}
              </h2>
              <p className="text-xs text-emerald-100/65 print:text-slate-600">
                {currentOrganization.plantLocation} &middot;{" "}
                {currentOrganization.sector}
              </p>
            </div>
            <div className="text-left text-xs sm:text-right">
              <p className="font-semibold text-emerald-200 print:text-slate-900">
                {currentPeriod.label}
              </p>
              <p className="font-mono text-emerald-100/60 print:text-slate-600">
                {currentPeriod.dateRangeLabel}
              </p>
              <p className="mt-1 text-emerald-100/75 print:text-slate-700">
                Prepared by: <strong>{settings.auditorName}</strong> ({settings.auditorRole})
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-emerald-500/15 bg-[#08120e] p-4 text-xs leading-relaxed text-emerald-100/80 print:border-slate-200 print:bg-slate-50 print:text-slate-800">
            <strong className="text-white print:text-slate-900">
              Executive Summary:
            </strong>{" "}
            During {currentPeriod.label}, {currentOrganization.name} recorded{" "}
            <strong className="font-mono text-emerald-300 print:text-slate-900">
              {formatNumberIN(kpi.totalTco2e, 2)} tCO2e
            </strong>{" "}
            across {periodActivities.length} logged activity entries (
            {kpi.hasComparison ? (kpi.totalDeltaPct > 0 ? `+${kpi.totalDeltaPct}%` : `${kpi.totalDeltaPct}%`) : "comparison unavailable"}{" "}
            {currentPeriod.comparisonLabel}). Scope 2 purchased electricity accounts
            for{" "}
            {kpi.totalTco2e > 0
              ? ((kpi.scope2Tco2e / kpi.totalTco2e) * 100).toFixed(1)
              : "0.0"}
            % of emissions, Scope 1 direct fuels for{" "}
            {kpi.totalTco2e > 0
              ? ((kpi.scope1Tco2e / kpi.totalTco2e) * 100).toFixed(1)
              : "0.0"}
            %, and Scope 3 value-chain activities for{" "}
            {kpi.totalTco2e > 0
              ? ((kpi.scope3Tco2e / kpi.totalTco2e) * 100).toFixed(1)
              : "0.0"}
            %. Output intensity stands at {kpi.intensityPerTonne} tCO2e/tonne.
          </div>
        </div>

        {/* Scope 1, 2, 3 Breakdown */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white print:text-slate-900">
            1. Total Emissions &amp; Scope 1 / 2 / 3 Breakdown
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-emerald-500/20 bg-[#08120e] p-3.5 print:border-slate-300 print:bg-white">
              <p className="text-[11px] text-emerald-100/60 print:text-slate-600">
                Total Footprint
              </p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-white print:text-slate-900">
                {formatNumberIN(kpi.totalTco2e, 2)} tCO2e
              </p>
              <p className="text-[11px] text-emerald-300 print:text-slate-600">
                {kpi.hasComparison ? (kpi.totalDeltaPct > 0 ? `+${kpi.totalDeltaPct}%` : `${kpi.totalDeltaPct}%`) : "Comparison unavailable"}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5 print:border-slate-300 print:bg-white">
              <p className="text-[11px] text-emerald-100/60 print:text-slate-600">
                Scope 1 (Direct)
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-amber-300 print:text-slate-900">
                {formatNumberIN(kpi.scope1Tco2e, 2)} tCO2e
              </p>
              <p className="text-[11px] text-emerald-100/50 print:text-slate-600">
                DG Diesel &amp; PNG
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5 print:border-slate-300 print:bg-white">
              <p className="text-[11px] text-emerald-100/60 print:text-slate-600">
                Scope 2 (Electricity)
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-300 print:text-slate-900">
                {formatNumberIN(kpi.scope2Tco2e, 2)} tCO2e
              </p>
              <p className="text-[11px] text-emerald-100/50 print:text-slate-600">
                Grid Power Intake
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5 print:border-slate-300 print:bg-white">
              <p className="text-[11px] text-emerald-100/60 print:text-slate-600">
                Scope 3 (Value Chain)
              </p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-teal-300 print:text-slate-900">
                {formatNumberIN(kpi.scope3Tco2e, 2)} tCO2e
              </p>
              <p className="text-[11px] text-emerald-100/50 print:text-slate-600">
                Freight, Travel, Waste
              </p>
            </div>
          </div>
        </div>

        {/* Top Emission Categories & Major Hotspots */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-white print:text-slate-900">
              2. Top Emission Categories
            </h3>
            <div className="divide-y divide-emerald-500/10 rounded-xl border border-emerald-500/15 bg-[#08120e] print:divide-slate-200 print:border-slate-300 print:bg-white">
              {categoryBreakdown.map((c) => (
                <div
                  key={c.category}
                  className="flex items-center justify-between px-4 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white print:text-slate-900">
                      {c.category}
                    </span>
                    <ScopeBadge scope={c.scope} />
                  </div>
                  <span className="font-mono tabular-nums text-emerald-300 print:text-slate-800">
                    {formatNumberIN(c.tco2e, 2)} t ({c.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-white print:text-slate-900">
              <Flame className="h-4 w-4 text-amber-400" />
              3. Major Emission Hotspots
            </h3>
            <div className="divide-y divide-emerald-500/10 rounded-xl border border-emerald-500/15 bg-[#08120e] print:divide-slate-200 print:border-slate-300 print:bg-white">
              {hotspots.map((h) => (
                <div
                  key={h.key}
                  className="flex items-center justify-between px-4 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-medium text-white print:text-slate-900">
                      {h.title}
                    </p>
                    <p className="text-[11px] text-emerald-100/55 print:text-slate-600">
                      {h.totalQuantity.toLocaleString("en-IN")} {h.unit} &middot;{" "}
                      {h.sharePct}% share
                    </p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <span className="font-semibold text-emerald-300 print:text-slate-900">
                      {formatNumberIN(h.tco2e, 1)} t
                    </span>
                    <span className="block text-[10px] text-emerald-100/55 print:text-slate-600">
                      {h.comparisonAvailable ? (h.deltaPct > 0 ? `+${h.deltaPct}%` : `${h.deltaPct}%`) : "No comparison available"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Monthly Comparison Table */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white print:text-slate-900">
            4. Monthly Emissions Comparison (tCO2e)
          </h3>
          <div className="overflow-x-auto rounded-xl border border-emerald-500/15 print:border-slate-300">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase text-emerald-100/60 print:border-slate-300 print:bg-slate-100 print:text-slate-700">
                  <th className="px-4 py-2.5">Month</th>
                  <th className="px-4 py-2.5 text-right">Scope 1</th>
                  <th className="px-4 py-2.5 text-right">Scope 2</th>
                  <th className="px-4 py-2.5 text-right">Scope 3</th>
                  <th className="px-4 py-2.5 text-right">Total</th>
                  <th className="px-4 py-2.5 text-right">Prior Comparison</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10 print:divide-slate-200">
                {monthlySeries.map((m) => (
                  <tr key={m.month}>
                    <td className="px-4 py-2 font-medium text-white print:text-slate-900">
                      {m.month}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums text-amber-300 print:text-slate-800">
                      {m.scope1}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums text-emerald-300 print:text-slate-800">
                      {m.scope2}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums text-teal-300 print:text-slate-800">
                      {m.scope3}
                    </td>
                    <td className="px-4 py-2 text-right font-mono font-semibold tabular-nums text-white print:text-slate-900">
                      {m.total}
                    </td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums text-emerald-100/60 print:text-slate-600">
                      {m.comparisonAvailable ? m.previousYearTotal : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommended Reduction Priorities */}
        <div>
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-white print:text-slate-900">
            <Target className="h-4 w-4 text-emerald-400" />
            5. Recommended Reduction Priorities
          </h3>
          <div className="space-y-2.5">
            {recommendedPriorities.map((p) => (
              <div
                key={p.rank}
                className="flex flex-col gap-1 rounded-xl border border-emerald-500/15 bg-[#08120e] px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between print:border-slate-300 print:bg-white"
              >
                <div>
                  <span className="font-mono font-semibold text-emerald-300 print:text-slate-900">
                    #{p.rank} {p.hotspot}
                  </span>{" "}
                  <span className="text-emerald-100/75 print:text-slate-700">
                    — {p.priorityAction}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] tabular-nums text-emerald-200 print:text-slate-700">
                  {formatNumberIN(p.tco2e, 1)} tCO2e ({p.sharePct}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Methodology & Assumptions */}
        <div className="rounded-xl border border-emerald-500/20 bg-[#07100c] p-4 text-xs print:border-slate-300 print:bg-slate-50">
          <h3 className="flex items-center gap-1.5 font-semibold text-white print:text-slate-900">
            <Info className="h-4 w-4 text-emerald-400" />
            6. Methodology, Factor Provenance &amp; Assumptions
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[11px] leading-relaxed text-emerald-100/75 print:text-slate-700">
            <li>
              <strong>Organizational Boundary:</strong> Operational control view for{" "}
              {currentOrganization.name} ({currentOrganization.plantLocation}).
            </li>
            <li>
              <strong>Factor Provenance Breakdown ({periodActivities.length} records):</strong>{" "}
              {dataQuality.officiallySourcedCount} Officially Sourced (Tier A) &middot;{" "}
              {dataQuality.orgDefinedCount} Org-Defined (Tier D) &middot;{" "}
              {dataQuality.illustrativeCount} Illustrative Demo Multipliers (Tier B) &middot;{" "}
              {dataQuality.customFactorCount} User-Provided Custom Factors (Tier C).
            </li>
            <li>
              <strong>Verification States:</strong>{" "}
              {dataQuality.verifiedCount} Verified &middot;{" "}
              {dataQuality.underReviewCount} Under review &middot;{" "}
              {dataQuality.unverifiedCount} Unverified &middot;{" "}
              {dataQuality.rejectedCount} Rejected.
            </li>
            <li>
              <strong>Non-Certification Notice:</strong> This report is an illustrative
              operational intelligence summary and does not constitute a certified
              regulatory or third-party assured GHG statement. Replace Tier B demo
              multipliers with verified CEA / IPCC / supplier-specific factors prior
              to statutory disclosures.
            </li>
          </ul>
        </div>
      </Card>

      {/* Template Quick-Preview Cards */}
      <div className="no-print grid grid-cols-1 gap-4 lg:grid-cols-3">
        {REPORT_TEMPLATES.map((tpl) => (
          <Card
            key={tpl.id}
            className="flex flex-col justify-between p-5 hover:border-emerald-400/30"
          >
            <div>
              <h3 className="text-sm font-semibold text-white">{tpl.title}</h3>
              <p className="mt-0.5 text-[11px] font-medium text-emerald-300/80">
                {tpl.framework}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/65">
                {tpl.description}
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-emerald-500/10 pt-3">
              <button
                type="button"
                onClick={() => setPreviewReport(tpl)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20"
              >
                <Eye className="h-3.5 w-3.5" />
                Quick Modal Preview
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Preview Modal */}
      {previewReport && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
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
                Illustrative Demo Preview: Figures aggregate your active{" "}
                {currentOrganization.name} dataset for {currentPeriod.label}.
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-emerald-500/15 bg-[#07100c] p-4">
                <div>
                  <span className="text-emerald-100/50">Prepared By</span>
                  <p className="font-semibold text-white">
                    {settings.auditorName} ({settings.auditorRole})
                  </p>
                </div>
                <div>
                  <span className="text-emerald-100/50">Total Inventory</span>
                  <p className="font-mono font-semibold text-emerald-300">
                    {formatNumberIN(kpi.totalTco2e, 2)} tCO2e
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-emerald-500/15 bg-[#07100c] px-4 py-3">
                <span className="flex items-center gap-1.5 text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Ready for CSV, JSON, or Print PDF export
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="rounded-lg border border-emerald-500/25 px-3 py-1.5 text-emerald-200 hover:bg-emerald-500/10"
                  >
                    JSON
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 font-semibold text-emerald-950 hover:bg-emerald-400"
                  >
                    Print PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
