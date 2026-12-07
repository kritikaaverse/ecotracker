"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, RotateCcw, Sliders } from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Card, DemoBanner } from "@/components/ui/Primitives";
import { Organization, WorkspaceSettings } from "@/types/ecotracker";

function OrganizationProfileForm({
  organization,
  onSave,
}: {
  organization: Organization;
  onSave: (patch: Partial<Organization>) => void;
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

  const handleSaveOrg = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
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

      <form onSubmit={handleSaveOrg} className="mt-5 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
            Organization Name
          </label>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
            Plant / Industrial Estate Location
          </label>
          <input
            type="text"
            value={plantLocation}
            onChange={(e) => setPlantLocation(e.target.value)}
            className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
            Manufacturing Sector
          </label>
          <input
            type="text"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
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
              value={revenueCr}
              onChange={(e) => setRevenueCr(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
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
              value={productionPerMonth}
              onChange={(e) => setProductionPerMonth(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Save Organization Profile
          </button>
        </div>
      </form>
    </Card>
  );
}

function WorkspacePreferencesForm({
  settings,
  onSave,
  onReset,
}: {
  settings: WorkspaceSettings;
  onSave: (patch: Partial<WorkspaceSettings>) => void;
  onReset: () => void;
}) {
  const [auditorName, setAuditorName] = useState(settings.auditorName);
  const [auditorRole, setAuditorRole] = useState(settings.auditorRole);
  const [auditorEmail, setAuditorEmail] = useState(settings.auditorEmail);
  const [alertThreshold, setAlertThreshold] = useState(
    String(settings.alertThresholdPct)
  );
  const [intensityTarget, setIntensityTarget] = useState(
    String(settings.intensityTargetPerTonne)
  );
  const [unitSystem, setUnitSystem] = useState(settings.defaultUnitSystem);
  const [weeklyDigest, setWeeklyDigest] = useState(settings.notifyWeeklyDigest);
  const [spikeAlerts, setSpikeAlerts] = useState(settings.notifySpikeAlerts);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      auditorName: auditorName.trim() || settings.auditorName,
      auditorRole: auditorRole.trim() || settings.auditorRole,
      auditorEmail: auditorEmail.trim() || settings.auditorEmail,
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
            Configure display units, operator details &amp; diagnostic triggers
          </p>
        </div>
      </div>

      <form onSubmit={handleSavePreferences} className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Demo User Name
            </label>
            <input
              type="text"
              value={auditorName}
              onChange={(e) => setAuditorName(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Role
            </label>
            <input
              type="text"
              value={auditorRole}
              onChange={(e) => setAuditorRole(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              Email
            </label>
            <input
              type="email"
              value={auditorEmail}
              onChange={(e) => setAuditorEmail(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
            />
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
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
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
              value={intensityTarget}
              onChange={(e) => setIntensityTarget(e.target.value)}
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm tabular-nums text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-emerald-100/80">
              KPI Unit
            </label>
            <select
              value={unitSystem}
              onChange={(e) =>
                setUnitSystem(e.target.value as "metric-tonnes" | "kilograms")
              }
              className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] px-3.5 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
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
              checked={weeklyDigest}
              onChange={(e) => setWeeklyDigest(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between text-xs text-emerald-100/85">
            <span>Flag DG diesel &amp; grid spikes above threshold</span>
            <input
              type="checkbox"
              checked={spikeAlerts}
              onChange={(e) => setSpikeAlerts(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Save Preferences
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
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
    resetDemoWorkspace,
  } = useEcoTracker();

  return (
    <div className="space-y-6">
      <DemoBanner />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OrganizationProfileForm
          key={currentOrganization.id}
          organization={currentOrganization}
          onSave={updateCurrentOrganization}
        />
        <WorkspacePreferencesForm
          key={`${settings.auditorName}-${settings.auditorRole}-${settings.auditorEmail}-${settings.alertThresholdPct}-${settings.defaultUnitSystem}`}
          settings={settings}
          onSave={updateSettings}
          onReset={resetDemoWorkspace}
        />
      </div>

      <Card className="p-4 text-xs text-emerald-100/65">
        <strong className="text-emerald-200">Persistence Notice:</strong>{" "}
        Changes to activity records, organization details, scenario simulator sliders,
        and preferences are persisted locally in your browser via{" "}
        <code className="rounded bg-emerald-950/60 px-1.5 py-0.5 font-mono text-[11px] text-emerald-300">
          localStorage
        </code>{" "}
        across page navigation and browser refreshes. No cloud synchronization or
        multi-user backend is active in this prototype.
      </Card>
    </div>
  );
}
