"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Compass,
  Factory,
  FileSpreadsheet,
  LayoutDashboard,
  Lightbulb,
  LogIn,
  Settings,
  Target,
  X,
} from "lucide-react";
import { cn } from "@/components/ui/Primitives";
import { useEcoTracker } from "@/context/EcoTrackerContext";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Emissions", href: "/emissions", icon: BarChart3 },
  { label: "Activity Records", href: "/activities", icon: Activity },
  { label: "Insights", href: "/insights", icon: Lightbulb },
  { label: "Reduction Planner", href: "/planner", icon: Target },
  { label: "Reports", href: "/reports", icon: FileSpreadsheet },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const { currentOrganization, insights, isDemoMode, authUser } =
    useEcoTracker();

  const itemsToRender = isDemoMode
    ? [
        { label: "Demo Overview", href: "/demo", icon: Compass },
        { label: "Sign In", href: "/login", icon: LogIn },
      ]
    : NAV_ITEMS;

  const navContent = (isMobile: boolean) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col justify-between bg-[#070f0c] text-emerald-50">
        <div>
          {/* Branding */}
          <div
            className={cn(
              "flex items-center border-b border-emerald-500/15 px-4 py-4",
              isCompact ? "justify-center" : "justify-between"
            )}
          >
            <Link
              href={isDemoMode ? "/demo" : "/"}
              onClick={onCloseMobile}
              className="flex items-center gap-3 overflow-hidden"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/35 bg-gradient-to-br from-emerald-500/25 via-emerald-600/20 to-emerald-950 shadow-[0_0_20px_-4px_rgba(16,185,129,0.5)]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-emerald-300"
                  aria-hidden="true"
                >
                  <path
                    d="M19 5C12.5 5 7 9.5 6 16.5C11.5 16.5 17 12.5 19 5Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6 19C8.5 14.5 11.5 11.5 15 9.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              {!isCompact && (
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-base font-semibold tracking-tight text-white">
                      EcoTracker
                    </span>
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-300">
                      IND
                    </span>
                  </div>
                  <p className="truncate text-[10px] tracking-wide text-emerald-300/75">
                    Measure. Understand. Reduce.
                  </p>
                </div>
              )}
            </Link>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/10 hover:text-white"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden rounded-lg border border-emerald-500/15 p-1 text-emerald-200/60 transition hover:border-emerald-500/35 hover:bg-emerald-500/10 hover:text-emerald-200 lg:inline-flex"
                aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
                title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCompact ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="space-y-1 px-3 py-4" aria-label="Primary navigation">
            {!isCompact && (
              <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-100/40">
                Carbon Intelligence
              </p>
            )}
            {itemsToRender.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/" || item.href === "/demo"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onCloseMobile}
                  title={isCompact ? item.label : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                    isCompact && "justify-center px-2",
                    isActive
                      ? "border border-emerald-500/30 bg-gradient-to-r from-emerald-500/18 to-emerald-900/20 text-white shadow-[0_6px_20px_-8px_rgba(16,185,129,0.5)]"
                      : "border border-transparent text-emerald-100/65 hover:border-emerald-500/15 hover:bg-emerald-500/[0.06] hover:text-emerald-50"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-emerald-300"
                        : "text-emerald-100/50 group-hover:text-emerald-300"
                    )}
                  />
                  {!isCompact && (
                    <span className="flex-1 truncate">{item.label}</span>
                  )}
                  {!isCompact &&
                    item.href === "/insights" &&
                    insights.length > 0 && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-emerald-300">
                        {insights.length}
                      </span>
                    )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Plant Status */}
        <div className="border-t border-emerald-500/15 p-3">
          {isCompact ? (
            <div
              className="flex justify-center rounded-xl border border-emerald-500/20 bg-emerald-950/35 p-2.5"
              title={`${currentOrganization.name} (${currentOrganization.plantLocation})`}
            >
              <Factory className="h-4 w-4 text-emerald-400" />
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-500/20 bg-gradient-to-br from-[#0c1a14] to-[#08110d] p-3.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Active Facility
                </span>
                <span className="rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-medium text-emerald-200">
                  {isDemoMode ? "Sandbox" : authUser?.role ?? "Tenant"}
                </span>
              </div>
              <p className="mt-1.5 truncate text-xs font-semibold text-white">
                {currentOrganization.name}
              </p>
              <p className="truncate text-[11px] text-emerald-100/60">
                {currentOrganization.plantLocation}
              </p>
              <p className="mt-1.5 truncate text-[10px] text-emerald-300/70">
                {currentOrganization.gridRegion}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "no-print hidden shrink-0 border-r border-emerald-500/15 transition-all duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-[260px]"
        )}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[275px] border-r border-emerald-500/20 shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
