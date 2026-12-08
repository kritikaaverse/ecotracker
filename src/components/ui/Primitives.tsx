"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import type { EmissionScope, VerificationStatus } from "@/types/ecotracker";

const emptySubscribe = () => () => {};

export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-emerald-500/15 bg-gradient-to-b from-[#0d1713]/95 to-[#09100d]/95 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.75)] backdrop-blur-sm transition-colors duration-200",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ScopeBadge({ scope }: { scope: EmissionScope | "All Scopes" }) {
  const styles: Record<EmissionScope | "All Scopes", string> = {
    "Scope 1": "border-amber-500/30 bg-amber-500/10 text-amber-300",
    "Scope 2": "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
    "Scope 3": "border-teal-400/30 bg-teal-400/10 text-teal-200",
    "All Scopes": "border-slate-500/30 bg-slate-500/10 text-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        styles[scope]
      )}
    >
      {scope}
    </span>
  );
}

export function VerificationBadge({
  status,
}: {
  status: VerificationStatus;
}) {
  const styles: Record<VerificationStatus, string> = {
    Verified: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
    "Under review": "border-sky-400/35 bg-sky-400/15 text-sky-200",
    Unverified: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    Rejected: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium",
        styles[status]
      )}
    >
      {status}
    </span>
  );
}

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl border border-emerald-500/10 bg-emerald-950/50",
        className
      )}
    />
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-500/20 bg-[#08100d]/70 px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
        {icon}
      </div>
      <h3 className="text-sm font-semibold text-emerald-50">{title}</h3>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-emerald-100/60">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function ErrorStateCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card className="border-rose-500/30 p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">
              Unable to load organization workspace
            </h2>
            <p className="mt-1 text-xs text-rose-200/80">{message}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Retry
          </button>
          <Link
            href="/demo"
            className="inline-flex items-center rounded-xl border border-emerald-500/25 px-3.5 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-500/10"
          >
            Open Read-Only Demo
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function DemoBanner({ compact = false }: { compact?: boolean }) {
  const { isDemoMode, currentOrganization, authUser } = useEcoTracker();

  if (!isDemoMode && currentOrganization && !currentOrganization.isDemo) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-950/35 text-emerald-200/85",
          compact ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
        )}
      >
        <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        <span>
          <strong className="font-semibold text-emerald-200">
            PostgreSQL Persisted Workspace:
          </strong>{" "}
          Authenticated tenant data for {currentOrganization.name} (
          {authUser?.role ?? "Member"}).
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-950/35 text-emerald-200/85",
        compact ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs"
      )}
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
      <span>
        <strong className="font-semibold text-emerald-200">
          {isDemoMode
            ? "Read-Only Demo Sandbox:"
            : "Seeded Demo Organization (PostgreSQL):"}
        </strong>{" "}
        Synthetic Indian SME manufacturing metrics &amp; non-certified reference
        multipliers for demonstration.
      </span>
    </div>
  );
}
