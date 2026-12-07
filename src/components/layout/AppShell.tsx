"use client";

import React, { useState } from "react";
import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { AddActivityModal } from "@/components/modals/AddActivityModal";
import { CalculationDetailModal } from "@/components/modals/CalculationDetailModal";
import { GuidedDemoOverlay } from "@/components/modals/GuidedDemoOverlay";
import { cn } from "@/components/ui/Primitives";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { toast, dismissToast } = useEcoTracker();

  return (
    <div className="flex min-h-screen w-full bg-transparent text-emerald-50">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMobileNav={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <AddActivityModal />
      <CalculationDetailModal />
      <GuidedDemoOverlay />

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "no-print fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md transition-all",
            toast.tone === "success" &&
              "border-emerald-500/35 bg-[#0b1913]/95 text-emerald-50",
            toast.tone === "info" &&
              "border-teal-400/35 bg-[#0a1615]/95 text-emerald-50",
            toast.tone === "warning" &&
              "border-amber-500/35 bg-[#19140a]/95 text-amber-50"
          )}
        >
          {toast.tone === "success" && (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          )}
          {toast.tone === "info" && (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
          )}
          {toast.tone === "warning" && (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-[11px] text-emerald-100/70">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={dismissToast}
            className="rounded p-0.5 text-emerald-100/50 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
