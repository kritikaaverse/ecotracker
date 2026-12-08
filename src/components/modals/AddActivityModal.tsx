"use client";

import React, { useMemo, useState } from "react";
import { AlertCircle, Calculator, CheckCircle2, Loader2, X } from "lucide-react";
import { CATEGORY_CONFIGS, SCOPE_CATEGORIES } from "@/data/demoData";
import {
  useEcoTracker,
  type ActivityMutationPayload,
} from "@/context/EcoTrackerContext";
import {
  calculateIllustrativeCo2eKg,
  formatFactorUnit,
} from "@/lib/calculations";
import type {
  ActivityCategory,
  ActivityRecord,
  ActivityUnit,
  EmissionFactorRecord,
  EmissionScope,
  FactorTier,
  Organization,
} from "@/types/ecotracker";

interface FormErrors {
  name?: string;
  quantity?: string;
  date?: string;
  customFactor?: string;
  factorSource?: string;
  submit?: string;
}

function AddActivityForm({
  editingActivity,
  preselectedCategory,
  currentOrganization,
  emissionFactors,
  onClose,
  onAdd,
  onUpdate,
}: {
  editingActivity: ActivityRecord | null;
  preselectedCategory: ActivityCategory | null;
  currentOrganization: Organization;
  emissionFactors: EmissionFactorRecord[];
  onClose: () => void;
  onAdd: (record: ActivityMutationPayload) => Promise<void>;
  onUpdate: (
    id: string,
    patch: Partial<ActivityMutationPayload>
  ) => Promise<void>;
}) {
  const initialConfig =
    CATEGORY_CONFIGS.find(
      (c) => c.category === (preselectedCategory ?? "Electricity")
    ) ?? CATEGORY_CONFIGS[0];

  const [name, setName] = useState(editingActivity?.name ?? "");
  const [facility, setFacility] = useState(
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
  const [factorTier, setFactorTier] = useState<FactorTier>(
    editingActivity?.factorTier ?? "illustrative"
  );
  const [selectedFactorId, setSelectedFactorId] = useState<string>(
    editingActivity?.emissionFactorId ?? ""
  );
  const [customFactorVal, setCustomFactorVal] = useState(
    editingActivity && editingActivity.factorTier !== "illustrative"
      ? String(editingActivity.emissionFactorValue)
      : ""
  );
  const [customFactorSource, setCustomFactorSource] = useState(
    editingActivity && editingActivity.factorTier !== "illustrative"
      ? editingActivity.factorSource
      : ""
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [idempotencyKey] = useState(
    () => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  );

  const availableCategories = useMemo(() => SCOPE_CATEGORIES[scope], [scope]);

  const categoryConfig = useMemo(
    () =>
      CATEGORY_CONFIGS.find((c) => c.category === category) ??
      CATEGORY_CONFIGS[0],
    [category]
  );

  const matchingCatalogFactors = useMemo(
    () =>
      emissionFactors.filter(
        (f) => f.category === category && f.unit === unit && f.isActive
      ),
    [category, emissionFactors, unit]
  );

  const handleScopeChange = (nextScope: EmissionScope) => {
    setScope(nextScope);
    const cats = SCOPE_CATEGORIES[nextScope];
    const nextCat = cats[0];
    setCategory(nextCat);
    setSelectedFactorId("");
    const cfg = CATEGORY_CONFIGS.find((c) => c.category === nextCat);
    if (cfg) setUnit(cfg.defaultUnit);
  };

  const handleCategoryChange = (nextCat: ActivityCategory) => {
    setCategory(nextCat);
    setSelectedFactorId("");
    const cfg = CATEGORY_CONFIGS.find((c) => c.category === nextCat);
    if (cfg) setUnit(cfg.defaultUnit);
  };

  const selectedCatalogFactor = useMemo(
    () => matchingCatalogFactors.find((f) => f.id === selectedFactorId) ?? null,
    [matchingCatalogFactors, selectedFactorId]
  );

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

  const parsedCustomFactor = Number(customFactorVal);
  const activeFactorValue = selectedCatalogFactor
    ? selectedCatalogFactor.factorValue
    : factorTier === "illustrative"
      ? illustrativeCalc.multiplier
      : Number.isFinite(parsedCustomFactor) && parsedCustomFactor > 0
        ? parsedCustomFactor
        : 0;

  const effectiveCo2eKg =
    Number.isFinite(parsedQty) && parsedQty > 0
      ? Number((parsedQty * activeFactorValue).toFixed(2))
      : 0;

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
    } else if (date < "2020-01-01" || date > "2030-12-31") {
      nextErrors.date = "Date must fall between 2020-01-01 and 2030-12-31.";
    }

    if (
      factorTier !== "illustrative" &&
      !selectedCatalogFactor
    ) {
      if (
        !customFactorVal.trim() ||
        Number.isNaN(parsedCustomFactor) ||
        parsedCustomFactor <= 0
      ) {
        nextErrors.customFactor = `Enter a positive factor in ${formatFactorUnit(unit)}.`;
      }
      if (!customFactorSource.trim()) {
        nextErrors.factorSource =
          "Provide the reference citation or supplier source name.";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors({});
    try {
      const payload: ActivityMutationPayload = {
        name: name.trim(),
        facility: facility.trim() || currentOrganization.plantLocation,
        category,
        unit,
        quantity: Number(parsedQty.toFixed(4)),
        date,
        notes: notes.trim() || null,
        factorTier: selectedCatalogFactor
          ? selectedCatalogFactor.tier
          : factorTier,
        emissionFactorId: selectedCatalogFactor?.id ?? null,
        customFactorValue:
          !selectedCatalogFactor && factorTier !== "illustrative"
            ? Number(parsedCustomFactor.toFixed(6))
            : null,
        factorSource:
          !selectedCatalogFactor && factorTier !== "illustrative"
            ? customFactorSource.trim()
            : selectedCatalogFactor?.source ?? null,
        geographicApplicability: currentOrganization.plantLocation,
        ...(editingActivity ? {} : { idempotencyKey }),
      };

      if (editingActivity) {
        await onUpdate(editingActivity.id, payload);
      } else {
        await onAdd(payload);
      }
      onClose();
    } catch (err) {
      setErrors({
        submit:
          err instanceof Error
            ? err.message
            : "Failed to save activity record.",
      });
    } finally {
      setIsSubmitting(false);
    }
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
              {currentOrganization.name} &middot; Server-verified calculation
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

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-6" noValidate>
          {errors.submit && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{errors.submit}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

            <div>
              <label
                htmlFor="act-facility"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Facility / Unit
              </label>
              <input
                id="act-facility"
                type="text"
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
            </div>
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
                onChange={(e) => {
                  setUnit(e.target.value as ActivityUnit);
                  setSelectedFactorId("");
                }}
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
                min="2020-01-01"
                max="2030-12-31"
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-emerald-50 focus:border-emerald-400 focus:outline-none"
              />
              {errors.date && (
                <p className="mt-1 text-xs text-rose-400">{errors.date}</p>
              )}
            </div>
          </div>

          {/* Factor Provenance & Calculation */}
          <div className="space-y-3 rounded-xl border border-emerald-500/20 bg-[#07110d] p-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-100">
                Emission Factor Source Tier
              </span>
            </div>

            {matchingCatalogFactors.length > 0 && (
              <div>
                <label
                  htmlFor="act-catalog-factor"
                  className="mb-1 block text-[11px] text-emerald-100/75"
                >
                  Select Catalog Factor (optional)
                </label>
                <select
                  id="act-catalog-factor"
                  value={selectedFactorId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedFactorId(id);
                    const match = matchingCatalogFactors.find(
                      (f) => f.id === id
                    );
                    if (match) setFactorTier(match.tier);
                  }}
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                >
                  <option value="">
                    Use tier default or enter custom citation below
                  </option>
                  {matchingCatalogFactors.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} — {f.factorValue} {f.factorUnit} (v{f.version},{" "}
                      {f.tier})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!selectedCatalogFactor && (
              <>
                <select
                  aria-label="Factor provenance tier"
                  value={factorTier}
                  onChange={(e) => setFactorTier(e.target.value as FactorTier)}
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                >
                  <option value="illustrative">
                    B. Illustrative Demo Multiplier (Non-Certified)
                  </option>
                  <option value="org_defined">
                    D. Organization-Defined Factor
                  </option>
                  <option value="custom">
                    C. User-Provided Custom Factor
                  </option>
                  <option value="officially_sourced">
                    A. Officially Sourced Reference Factor (User-Cited)
                  </option>
                </select>

                {factorTier !== "illustrative" && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] text-emerald-100/75">
                        Factor ({formatFactorUnit(unit)}) *
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={customFactorVal}
                        onChange={(e) => setCustomFactorVal(e.target.value)}
                        placeholder="e.g., 0.716"
                        className="w-full rounded-xl border border-emerald-500/25 bg-[#060c09] px-3 py-2 text-xs tabular-nums text-emerald-50 focus:border-emerald-400 focus:outline-none"
                      />
                      {errors.customFactor && (
                        <p className="mt-1 text-[11px] text-rose-400">
                          {errors.customFactor}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-emerald-100/75">
                        Source Citation / Reference *
                      </label>
                      <input
                        type="text"
                        value={customFactorSource}
                        onChange={(e) => setCustomFactorSource(e.target.value)}
                        placeholder={
                          factorTier === "officially_sourced"
                            ? "e.g., CEA Grid Baseline v20"
                            : "e.g., Supplier EPD / Lab test"
                        }
                        className="w-full rounded-xl border border-emerald-500/25 bg-[#060c09] px-3 py-2 text-xs text-emerald-50 focus:border-emerald-400 focus:outline-none"
                      />
                      {errors.factorSource && (
                        <p className="mt-1 text-[11px] text-rose-400">
                          {errors.factorSource}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex items-baseline justify-between gap-4 border-t border-emerald-500/10 pt-2.5">
              <p className="text-[11px] text-emerald-100/55">
                {selectedCatalogFactor
                  ? `Catalog: ${selectedCatalogFactor.source} (v${selectedCatalogFactor.version})`
                  : factorTier === "illustrative"
                    ? illustrativeCalc.note
                    : `Preview: ${parsedQty > 0 ? parsedQty : 0} ${unit} × ${activeFactorValue} ${formatFactorUnit(unit)}`}
              </p>
              <div className="shrink-0 text-right">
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
    emissionFactors,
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
      emissionFactors={emissionFactors}
      onClose={closeActivityModal}
      onAdd={addActivity}
      onUpdate={updateActivity}
    />
  );
}
