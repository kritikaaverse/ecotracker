"use client";

import React, { useSyncExternalStore } from "react";
import { EmissionScope } from "@/types/ecotracker";

const emptySubscribe = () => () => {};

export function useIsMounted(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function cn(...classes: Array<string | false | null | undefined>): string {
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
    "Scope 1":
      "border-amber-500/30 bg-amber-500/10 text-amber-300",
    "Scope 2":
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
    "Scope 3":
      "border-teal-400/30 bg-teal-400/10 text-teal-200",
    "All Scopes":
      "border-slate-500/30 bg-slate-500/10 text-slate-200",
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

export function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-emerald-950/50 border border-emerald-500/10",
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

export function DemoBanner({ compact = false }: { compact?: boolean }) {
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
          Illustrative Demo Data:
        </strong>{" "}
        Synthetic Indian SME manufacturing metrics &amp; non-certified reference
        multipliers for demonstration.
      </span>
    </div>
  );
}
