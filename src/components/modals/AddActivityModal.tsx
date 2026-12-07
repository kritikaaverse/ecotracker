"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Calculator, CheckCircle2, Loader2, X } from "lucide-react";
import { CATEGORY_CONFIGS, SCOPE_CATEGORIES } from "@/data/demoData";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import {
  calculateIllustrativeCo2eKg,
  getMonthKeyFromDate,
} from "@/lib/calculations";
import {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  EmissionScope,
  Organization,
} from "@/types/ecotracker";

interface FormErrors {
  name?: string;
  quantity?: string;
  date?: string;
  customCo2eKg?: string;
}

function AddActivityForm({
  editingActivity,
  preselectedCategory,
  currentOrganization,
  onClose,
  onAdd,
  onUpdate,
}: {
  editingActivity: ActivityRecord | null;
  preselectedCategory: ActivityCategory | null;
  currentOrganization: Organization;
  onClose: () => void;
  onAdd: (record: Omit<ActivityRecord, "id">) => void;
  onUpdate: (id: string, patch: Partial<ActivityRecord>) => void;
}) {
  const initialConfig =
    CATEGORY_CONFIGS.find(
      (c) => c.category === (preselectedCategory ?? "Electricity")
    ) ?? CATEGORY_CONFIGS[0];

  const [name, setName] = useState(editingActivity?.name ?? "");
  const [facility] = useState(
    editingActivity?.facility ?? currentOrganization.plantLocation
  );
  const [scope, setScope] = useState<EmissionScope>(
    editingActivity?.scope ?? initialConfig.defaultScope
  );
  const [category, setCategory] = useState<ActivityCategory>(
    editingActivity?.category ?? initialConfig.category
  );
  const [unit, setUnit] = useState<ActivityUnit>(
    editingActivity?.unit ?? initialConfig.defaultUnit
  );
  const [quantity, setQuantity] = useState(
    editingActivity ? String(editingActivity.quantity) : ""
  );
  const [date, setDate] = useState(editingActivity?.date ?? "2026-12-06");
  const [notes, setNotes] = useState(editingActivity?.notes ?? "");
  const [useCustomCo2e, setUseCustomCo2e] = useState(
    Boolean(editingActivity?.isCustomMultiplier)
  );
  const [customCo2eKg, setCustomCo2eKg] = useState(
    editingActivity?.isCustomMultiplier ? String(editingActivity.co2eKg) : ""
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableCategories = useMemo(() => SCOPE_CATEGORIES[scope], [scope]);

  const categoryConfig = useMemo(
    () =>
      CATEGORY_CONFIGS.find((c) => c.category === category) ??
      CATEGORY_CONFIGS[0],
    [category]
  );

  const handleScopeChange = (nextScope: EmissionScope) => {
    setScope(nextScope);
    const cats = SCOPE_CATEGORIES[nextScope];
    const nextCat = cats[0];
    setCategory(nextCat);
    const cfg = CATEGORY_CONFIGS.find((c) => c.category === nextCat);
    if (cfg) setUnit(cfg.defaultUnit);
  };

  const handleCategoryChange = (nextCat: ActivityCategory) => {
    setCategory(nextCat);
    const cfg = CATEGORY_CONFIGS.find((c) => c.category === nextCat);
    if (cfg) {
      setUnit(cfg.defaultUnit);
    }
  };

  const parsedQty = Number(quantity);
  const illustrativeCalc = useMemo(
    () =>
      calculateIllustrativeCo2eKg(
        category,
        unit,
        Number.isFinite(parsedQty) ? parsedQty : 0
      ),
    [category, unit, parsedQty]
  );

  const effectiveCo2eKg = useCustomCo2e
    ? Number(customCo2eKg) || 0
    : illustrativeCalc.co2eKg;

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!name.trim() || name.trim().length < 3) {
      nextErrors.name =
        "Enter a descriptive activity name (at least 3 characters).";
    }
    if (!quantity.trim() || Number.isNaN(parsedQty) || parsedQty <= 0) {
      nextErrors.quantity =
        "Quantity must be a positive number greater than 0.";
    }
    if (!date) {
      nextErrors.date = "Select an activity date.";
    } else if (date < "2025-04-01" || date > "2027-03-31") {
      nextErrors.date = "Date must fall within FY 2025–26 or FY 2026–27.";
    }
    if (useCustomCo2e) {
      const parsedCustom = Number(customCo2eKg);
      if (
        !customCo2eKg.trim() ||
        Number.isNaN(parsedCustom) ||
        parsedCustom <= 0
      ) {
        nextErrors.customCo2eKg =
          "Enter a valid verified CO2e value in kgCO2e (> 0).";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      const payload = {
        organizationId: currentOrganization.id,
        name: name.trim(),
        facility: facility.trim() || currentOrganization.plantLocation,
        category,
        scope,
        quantity: Number(parsedQty.toFixed(2)),
        unit,
        co2eKg: Number(effectiveCo2eKg.toFixed(2)),
        date,
        monthKey: getMonthKeyFromDate(date),
        notes: notes.trim() || undefined,
        isCustomMultiplier: useCustomCo2e,
        sourceLabel: useCustomCo2e
          ? "Custom Entered CO2e"
          : "Illustrative Demo Multiplier",
      };

      if (editingActivity) {
        onUpdate(editingActivity.id, payload);
      } else {
        onAdd(payload);
      }
      setIsSubmitting(false);
      onClose();
    }, 240);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-500/25 bg-[#0a1310] shadow-[0_25px_70px_-15px_rgba(0,0,0,0.9)]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-emerald-500/15 bg-[#0a1310]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <h2
              id="activity-modal-title"
              className="text-base font-semibold text-emerald-50"
            >
              {editingActivity ? "Edit Activity Record" : "Log Emission Activity"}
            </h2>
            <p className="text-xs text-emerald-100/60">
              {currentOrganization.name} &middot;{" "}
              {currentOrganization.plantLocation}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-emerald-100/60 transition hover:bg-emerald-500/10 hover:text-emerald-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/35 px-3.5 py-2.5 text-[11px] leading-relaxed text-emerald-200/80">
            <strong className="font-semibold text-emerald-300">
              Illustrative Calculation Notice:
            </strong>{" "}
            Default CO2e estimates use synthetic demo multipliers for previewing
            workflows — not certified CEA/IPCC factors. Enable{" "}
            <span className="font-medium text-emerald-200">
              Custom Verified CO2e
            </span>{" "}
            to enter audited supplier figures directly.
          </div>

          <div>
            <label
              htmlFor="act-name"
              className="mb-1.5 block text-xs font-medium text-emerald-100/85"
            >
              Activity Name <span className="text-emerald-400">*</span>
            </label>
            <input
              id="act-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., CNC Bay 2 Grid Electricity Meter"
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-emerald-50 placeholder:text-emerald-100/30 focus:border-emerald-400 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 flex items-center gap-1 text-xs text-rose-400">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="act-scope"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Emission Scope
              </label>
              <select
                id="act-scope"
                value={scope}
                onChange={(e) =>
                  handleScopeChange(e.target.value as EmissionScope)
                }
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
              >
                <option value="Scope 1">Scope 1 (Direct Fuels)</option>
                <option value="Scope 2">Scope 2 (Grid Electricity)</option>
                <option value="Scope 3">Scope 3 (Value Chain)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="act-category"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Activity Category
              </label>
              <select
                id="act-category"
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as ActivityCategory)
                }
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="act-qty"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Quantity <span className="text-emerald-400">*</span>
              </label>
              <input
                id="act-qty"
                type="number"
                step="any"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 14500"
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-emerald-50 placeholder:text-emerald-100/30 focus:border-emerald-400 focus:outline-none"
              />
              {errors.quantity && (
                <p className="mt-1 text-xs text-rose-400">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="act-unit"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Unit
              </label>
              <select
                id="act-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as ActivityUnit)}
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
              >
                {categoryConfig.allowedUnits.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="act-date"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Activity Date <span className="text-emerald-400">*</span>
              </label>
              <input
                id="act-date"
                type="date"
                value={date}
                min="2025-04-01"
                max="2027-03-31"
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-rose-400">{errors.date}</p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-500/20 bg-[#07110d] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-100">
                  Estimated Emissions Impact
                </span>
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-xs text-emerald-200/80">
                <input
                  type="checkbox"
                  checked={useCustomCo2e}
                  onChange={(e) => setUseCustomCo2e(e.target.checked)}
                  className="h-3.5 w-3.5 accent-emerald-500"
                />
                Override with verified CO2e (kg)
              </label>
            </div>

            {useCustomCo2e ? (
              <div className="mt-3">
                <input
                  type="number"
                  step="any"
                  min="0"
                  value={customCo2eKg}
                  onChange={(e) => setCustomCo2eKg(e.target.value)}
                  placeholder="Enter exact kgCO2e from audit invoice"
                  className="w-full rounded-xl border border-emerald-500/25 bg-[#060c09] px-3.5 py-2 text-sm tabular-nums text-emerald-50 placeholder:text-emerald-100/30 focus:border-emerald-400 focus:outline-none"
                />
                {errors.customCo2eKg && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.customCo2eKg}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-2.5 flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-[11px] text-emerald-100/55">
                    {illustrativeCalc.note}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-semibold tabular-nums text-emerald-300">
                    {(effectiveCo2eKg / 1000).toFixed(3)}{" "}
                    <span className="text-xs font-normal text-emerald-200/70">
                      tCO2e
                    </span>
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-emerald-100/50">
                    {effectiveCo2eKg.toLocaleString("en-IN")} kgCO2e
                  </p>
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="act-notes"
              className="mb-1.5 block text-xs font-medium text-emerald-100/85"
            >
              Facility / Operational Notes (optional)
            </label>
            <textarea
              id="act-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Meter reading reference, invoice number, or shift context..."
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2 text-sm text-emerald-50 placeholder:text-emerald-100/30 focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-emerald-500/15 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-emerald-500/20 px-4 py-2 text-xs font-medium text-emerald-100/80 transition hover:bg-emerald-500/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-semibold text-emerald-950 shadow-[0_0_24px_-4px_rgba(16,185,129,0.65)] transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {editingActivity ? "Save Changes" : "Record Activity"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddActivityModal() {
  const {
    isActivityModalOpen,
    closeActivityModal,
    editingActivity,
    preselectedCategory,
    currentOrganization,
    addActivity,
    updateActivity,
  } = useEcoTracker();

  if (!isActivityModalOpen) return null;

  const formKey = `${editingActivity?.id ?? "new"}-${preselectedCategory ?? "default"}-${currentOrganization.id}`;

  return (
    <AddActivityForm
      key={formKey}
      editingActivity={editingActivity}
      preselectedCategory={preselectedCategory}
      currentOrganization={currentOrganization}
      onClose={closeActivityModal}
      onAdd={addActivity}
      onUpdate={updateActivity}
    />
  );
}
