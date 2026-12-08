"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Database,
  Plus,
  RefreshCw,
  Shield,
  Sliders,
  Users,
} from "lucide-react";
import { CATEGORY_CONFIGS } from "@/data/demoData";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, DemoBanner } from "@/components/ui/Primitives";
import type {
  ActivityCategory,
  ActivityUnit,
  MembershipRole,
  Organization,
  WorkspaceSettings,
} from "@/types/ecotracker";

function OrganizationProfileForm({
  organization,
  canEdit,
  onSave,
}: {
  organization: Organization;
  canEdit: boolean;
  onSave: (patch: Partial<Organization>) => Promise<void>;
}) {
  const [orgName, setOrgName] = useState(organization.name);
  const [plantLocation, setPlantLocation] = useState(
    organization.plantLocation
  );
  const [sector, setSector] = useState(organization.sector);
  const [revenueCr, setRevenueCr] = useState(
    String(organization.annualRevenueCr)
  );
  const [productionPerMonth, setProductionPerMonth] = useState(
    String(organization.productionTonnesPerMonth)
  );
  const [saving, setSaving] = useState(false);

  const handleSaveOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || saving) return;
    setSaving(true);
    try {
      await onSave({
        name: orgName.trim() || organization.name,
        plantLocation: plantLocation.trim() || organization.plantLocation,
        sector: sector.trim() || organization.sector,
        annualRevenueCr:
          Number(revenueCr) > 0
            ? Number(revenueCr)
            : organization.annualRevenueCr,
        productionTonnesPerMonth:
          Number(productionPerMonth) > 0
            ? Number(productionPerMonth)
            : organization.productionTonnesPerMonth,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2.5 border-b border-emerald-500/15 pb-4">
        <Building2 className="h-4 w-4 text-emerald-400" />
        <div>
          <h2 className="text-base font-semibold text-white">
            Facility &amp; Organization Profile
          </h2>
          <p className="text-xs text-emerald-100/60">
            Updates intensity denominators across Analytics &amp; Reports
          </p>
        </div>
      </div>

      <form onSubmit={(e) => void handleSaveOrg(e)} className="mt-5 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
            Organization Name
          </label>
          <input
            type="text"
            disabled={!canEdit}
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
            Plant / Industrial Estate Location
          </label>
          <input
            type="text"
            disabled={!canEdit}
            value={plantLocation}
            onChange={(e) => setPlantLocation(e.target.value)}
            className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
            Manufacturing Sector
          </label>
          <input
            type="text"
            disabled={!canEdit}
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Annual Turnover (₹ Cr)
            </label>
            <input
              type="number"
              step="any"
              min="1"
              disabled={!canEdit}
              value={revenueCr}
              onChange={(e) => setRevenueCr(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Monthly Output (tonnes)
            </label>
            <input
              type="number"
              step="any"
              min="1"
              disabled={!canEdit}
              value={productionPerMonth}
              onChange={(e) => setProductionPerMonth(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        <div className="pt-2">
          {canEdit ? (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Organization Profile"}
            </button>
          ) : (
            <p className="text-[11px] text-amber-200/80">
              Organization profile editing requires Owner or Admin role.
            </p>
          )}
        </div>
      </form>
    </Card>
  );
}

function WorkspacePreferencesForm({
  settings,
  canEdit,
  onSave,
  onSync,
}: {
  settings: WorkspaceSettings;
  canEdit: boolean;
  onSave: (patch: Partial<WorkspaceSettings>) => Promise<void>;
  onSync: () => Promise<void>;
}) {
  const [alertThreshold, setAlertThreshold] = useState(
    String(settings.alertThresholdPct)
  );
  const [intensityTarget, setIntensityTarget] = useState(
    String(settings.intensityTargetPerTonne)
  );
  const [unitSystem, setUnitSystem] = useState(settings.defaultUnitSystem);
  const [weeklyDigest, setWeeklyDigest] = useState(settings.notifyWeeklyDigest);
  const [spikeAlerts, setSpikeAlerts] = useState(settings.notifySpikeAlerts);
  const [saving, setSaving] = useState(false);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || saving) return;
    setSaving(true);
    try {
      await onSave({
        alertThresholdPct: Math.min(
          50,
          Math.max(1, Number(alertThreshold) || settings.alertThresholdPct)
        ),
        intensityTargetPerTonne:
          Number(intensityTarget) > 0
            ? Number(intensityTarget)
            : settings.intensityTargetPerTonne,
        defaultUnitSystem: unitSystem,
        notifyWeeklyDigest: weeklyDigest,
        notifySpikeAlerts: spikeAlerts,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2.5 border-b border-emerald-500/15 pb-4">
        <Sliders className="h-4 w-4 text-emerald-400" />
        <div>
          <h2 className="text-base font-semibold text-white">
            Workspace Preferences &amp; Thresholds
          </h2>
          <p className="text-xs text-emerald-100/60">
            Configure display units &amp; diagnostic spike triggers
          </p>
        </div>
      </div>

      <form
        onSubmit={(e) => void handleSavePreferences(e)}
        className="mt-5 space-y-4"
      >
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5 text-xs sm:grid-cols-3">
          <div>
            <span className="text-emerald-100/50">Authenticated User</span>
            <p className="mt-0.5 font-semibold text-white">
              {settings.auditorName}
            </p>
          </div>
          <div>
            <span className="text-emerald-100/50">Assigned Role</span>
            <p className="mt-0.5 font-mono font-semibold text-emerald-300">
              {settings.auditorRole}
            </p>
          </div>
          <div>
            <span className="text-emerald-100/50">Email</span>
            <p className="mt-0.5 truncate text-emerald-100/80">
              {settings.auditorEmail}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Spike Alert (%)
            </label>
            <input
              type="number"
              min="1"
              max="50"
              disabled={!canEdit}
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Target (tCO2e/t)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.05"
              disabled={!canEdit}
              value={intensityTarget}
              onChange={(e) => setIntensityTarget(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              KPI Unit
            </label>
            <select
              disabled={!canEdit}
              value={unitSystem}
              onChange={(e) =>
                setUnitSystem(e.target.value as "metric-tonnes" | "kilograms")
              }
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none disabled:opacity-60"
            >
              <option value="metric-tonnes">tCO2e</option>
              <option value="kilograms">kgCO2e</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border border-emerald-500/15 bg-[#08120e] p-3.5">
          <label className="flex cursor-pointer items-center justify-between text-xs text-emerald-100/85">
            <span>Weekly plant emissions digest</span>
            <input
              type="checkbox"
              disabled={!canEdit}
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-xs text-emerald-100/85">
            <span>Flag DG diesel &amp; grid spikes above threshold</span>
            <input
              type="checkbox"
              disabled={!canEdit}
              checked={spikeAlerts}
              onChange={(e) => setSpikeAlerts(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {canEdit ? (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400 disabled:opacity-60"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          ) : (
            <p className="text-[11px] text-amber-200/80">
              Preferences editing requires Owner or Admin role.
            </p>
          )}

          <button
            type="button"
            onClick={() => void onSync()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh from Database
          </button>
        </div>
      </form>
    </Card>
  );
}

export default function SettingsPage() {
  const {
    currentOrganization,
    updateCurrentOrganization,
    settings,
    updateSettings,
    refreshWorkspace,
    can,
    emissionFactors,
    createEmissionFactor,
    members,
    loadMembers,
    addMember,
    updateMemberRole,
    showToast,
  } = useEcoTracker();

  const canEditOrg = can("org:update");
  const canEditSettings = can("settings:update");
  const canManageFactors = can("factor:manage");
  const canReadMembers = can("members:read");
  const canManageMembers = can("members:manage");
  const canManageAdmins = can("members:manage_admins");

  // Factor creation form state
  const [efName, setEfName] = useState("");
  const [efCategory, setEfCategory] =
    useState<ActivityCategory>("Electricity");
  const [efUnit, setEfUnit] = useState<ActivityUnit>("kWh");
  const [efValue, setEfValue] = useState("");
  const [efSource, setEfSource] = useState("");
  const [efVersion, setEfVersion] = useState("1.0");
  const [efEffectiveFrom, setEfEffectiveFrom] = useState("2026-04-01");

  // Member addition form state
  const [memEmail, setMemEmail] = useState("");
  const [memName, setMemName] = useState("");
  const [memPassword, setMemPassword] = useState("");
  const [memRole, setMemRole] = useState<MembershipRole>("ANALYST");

  useEffect(() => {
    if (canReadMembers) {
      void loadMembers();
    }
  }, [canReadMembers, currentOrganization.id, loadMembers]);

  const handleCreateFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    const numVal = Number(efValue);
    if (!efName.trim() || !efSource.trim() || !Number.isFinite(numVal) || numVal <= 0) {
      showToast(
        "Invalid factor input",
        "Enter factor name, positive numeric value, and source citation.",
        "warning"
      );
      return;
    }
    try {
      await createEmissionFactor({
        name: efName.trim(),
        category: efCategory,
        unit: efUnit,
        factorValue: numVal,
        tier: "org_defined",
        source: efSource.trim(),
        version: efVersion.trim() || "1.0",
        yearLabel: "FY 2026–27",
        geographicScope: currentOrganization.plantLocation,
        effectiveFrom: efEffectiveFrom,
      });
      setEfName("");
      setEfValue("");
      setEfSource("");
    } catch (err) {
      showToast(
        "Failed to create factor",
        err instanceof Error ? err.message : "Error creating emission factor.",
        "warning"
      );
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memEmail.trim() || !memName.trim()) {
      showToast("Missing details", "Enter member email and name.", "warning");
      return;
    }
    try {
      await addMember({
        email: memEmail.trim(),
        name: memName.trim(),
        ...(memPassword ? { password: memPassword } : {}),
        role: memRole,
      });
      setMemEmail("");
      setMemName("");
      setMemPassword("");
    } catch (err) {
      showToast(
        "Failed to add member",
        err instanceof Error ? err.message : "Error adding member.",
        "warning"
      );
    }
  };

  return (
    <div className="space-y-6">
      <DemoBanner />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OrganizationProfileForm
          key={currentOrganization.id}
          organization={currentOrganization}
          canEdit={canEditOrg}
          onSave={updateCurrentOrganization}
        />
        <WorkspacePreferencesForm
          key={`${currentOrganization.id}-${settings.alertThresholdPct}-${settings.defaultUnitSystem}`}
          settings={settings}
          canEdit={canEditSettings}
          onSave={updateSettings}
          onSync={refreshWorkspace}
        />
      </div>

      {/* Versioned Emission Factors Catalog */}
      <Card className="p-6">
        <div className="flex items-center gap-2.5 border-b border-emerald-500/15 pb-4">
          <Database className="h-4 w-4 text-emerald-400" />
          <div>
            <h2 className="text-base font-semibold text-white">
              Emission Factor Catalog &amp; Versioning
            </h2>
            <p className="text-xs text-emerald-100/60">
              Distinguishes official, organization-defined, and illustrative
              factors with effective dates. Historical activity snapshots never
              mutate retroactively.
            </p>
          </div>
        </div>

        {canManageFactors && (
          <form
            onSubmit={(e) => void handleCreateFactor(e)}
            className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-emerald-500/15 bg-[#08120e] p-4 sm:grid-cols-6"
          >
            <input
              type="text"
              placeholder="Factor name"
              value={efName}
              onChange={(e) => setEfName(e.target.value)}
              className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-white sm:col-span-2"
            />
            <select
              aria-label="Factor category"
              value={efCategory}
              onChange={(e) => {
                const cat = e.target.value as ActivityCategory;
                setEfCategory(cat);
                const cfg = CATEGORY_CONFIGS.find((c) => c.category === cat);
                if (cfg) setEfUnit(cfg.defaultUnit);
              }}
              className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-2.5 py-2 text-xs text-white"
            >
              {CATEGORY_CONFIGS.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              placeholder={`kgCO2e / ${efUnit}`}
              value={efValue}
              onChange={(e) => setEfValue(e.target.value)}
              className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs tabular-nums text-white"
            />
            <input
              type="text"
              placeholder="Source citation"
              value={efSource}
              onChange={(e) => setEfSource(e.target.value)}
              className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ver"
                value={efVersion}
                onChange={(e) => setEfVersion(e.target.value)}
                className="w-16 rounded-lg border border-emerald-500/20 bg-[#060c09] px-2 py-2 text-xs text-white"
              />
              <input
                type="date"
                value={efEffectiveFrom}
                onChange={(e) => setEfEffectiveFrom(e.target.value)}
                className="hidden"
              />
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase tracking-wider text-emerald-100/55">
                <th className="px-4 py-2.5">Factor</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Tier</th>
                <th className="px-4 py-2.5 text-right">Value</th>
                <th className="px-4 py-2.5">Version</th>
                <th className="px-4 py-2.5">Effective From</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {emissionFactors.map((ef) => (
                <tr key={ef.id} className="hover:bg-emerald-500/[0.04]">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-white">{ef.name}</p>
                    <p className="text-[10px] text-emerald-100/50">
                      {ef.source}
                    </p>
                  </td>
                  <td className="px-4 py-2.5 text-emerald-100/80">
                    {ef.category}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-emerald-300">
                    {ef.tier}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-200">
                    {ef.factorValue} {ef.factorUnit}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-emerald-100/70">
                    {ef.version}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-emerald-100/60">
                    {ef.effectiveFrom}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Organization Members & RBAC */}
      {canReadMembers && (
        <Card className="p-6">
          <div className="flex items-center gap-2.5 border-b border-emerald-500/15 pb-4">
            <Users className="h-4 w-4 text-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-white">
                Organization Members &amp; Role-Based Access
              </h2>
              <p className="text-xs text-emerald-100/60">
                Tenant-isolated RBAC enforced independently on every server
                endpoint (Owner, Admin, Analyst, Viewer)
              </p>
            </div>
          </div>

          {canManageMembers && (
            <form
              onSubmit={(e) => void handleAddMember(e)}
              className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-emerald-500/15 bg-[#08120e] p-4 sm:grid-cols-5"
            >
              <input
                type="email"
                placeholder="Member email"
                value={memEmail}
                onChange={(e) => setMemEmail(e.target.value)}
                className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="Full name"
                value={memName}
                onChange={(e) => setMemName(e.target.value)}
                className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-white"
              />
              <input
                type="password"
                placeholder="Initial password (min 8 chars)"
                value={memPassword}
                onChange={(e) => setMemPassword(e.target.value)}
                className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-3 py-2 text-xs text-white"
              />
              <select
                aria-label="Member role"
                value={memRole}
                onChange={(e) => setMemRole(e.target.value as MembershipRole)}
                className="rounded-lg border border-emerald-500/20 bg-[#060c09] px-2.5 py-2 text-xs text-white"
              >
                <option value="VIEWER">VIEWER</option>
                <option value="ANALYST">ANALYST</option>
                {canManageAdmins && <option value="ADMIN">ADMIN</option>}
                {canManageAdmins && <option value="OWNER">OWNER</option>}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Member
              </button>
            </form>
          )}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-emerald-500/15 bg-[#08110d] text-[11px] font-semibold uppercase tracking-wider text-emerald-100/55">
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-500/10">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-emerald-500/[0.04]">
                    <td className="px-4 py-2.5 font-medium text-white">
                      {m.name}
                    </td>
                    <td className="px-4 py-2.5 text-emerald-100/75">
                      {m.email}
                    </td>
                    <td className="px-4 py-2.5">
                      {canManageMembers &&
                      (canManageAdmins ||
                        (m.role !== "OWNER" && m.role !== "ADMIN")) ? (
                        <select
                          aria-label={`Role for ${m.name}`}
                          value={m.role}
                          onChange={(e) =>
                            void updateMemberRole(
                              m.id,
                              e.target.value as MembershipRole
                            ).catch((err) =>
                              showToast(
                                "Role change rejected",
                                err instanceof Error
                                  ? err.message
                                  : "Forbidden.",
                                "warning"
                              )
                            )
                          }
                          className="rounded-lg border border-emerald-500/25 bg-[#060c09] px-2.5 py-1 text-xs font-mono text-emerald-200"
                        >
                          <option value="VIEWER">VIEWER</option>
                          <option value="ANALYST">ANALYST</option>
                          {canManageAdmins && (
                            <option value="ADMIN">ADMIN</option>
                          )}
                          {canManageAdmins && (
                            <option value="OWNER">OWNER</option>
                          )}
                        </select>
                      ) : (
                        <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                          {m.role}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card className="flex items-start gap-2.5 p-4 text-xs text-emerald-100/65">
        <Shield className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        <p>
          <strong className="text-emerald-200">
            PostgreSQL Persistence &amp; Tenant Isolation:
          </strong>{" "}
          All organization records, activity logs, emission factor versions,
          reduction initiatives, scenarios, and audit events are persisted on the
          server in PostgreSQL and isolated by authenticated session membership.
        </p>
      </Card>
    </div>
  );
}
