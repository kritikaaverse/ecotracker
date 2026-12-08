"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  CalendarRange,
  CheckCheck,
  ChevronDown,
  Compass,
  LogIn,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Settings,
  UserCircle2,
} from "lucide-react";
import { REPORTING_PERIODS } from "@/data/demoData";
import { useEcoTracker } from "@/context/EcoTrackerContext";
import { cn } from "@/components/ui/Primitives";
import type { ReportingPeriodId } from "@/types/ecotracker";

const PAGE_HEADINGS: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Welcome back",
    subtitle: "Industrial carbon accounting & plant sustainability intelligence",
  },
  "/demo": {
    title: "Demo Sandbox",
    subtitle: "Read-only illustrative carbon accounting showcase",
  },
  "/emissions": {
    title: "Emissions Analytics",
    subtitle: "Scope 1, 2 & 3 trends, intensities, and category attribution",
  },
  "/activities": {
    title: "Activity Records",
    subtitle:
      "Plant energy, fuel, logistics & waste ledger with verification & CSV export",
  },
  "/insights": {
    title: "Sustainability Insights",
    subtitle: "Deterministic variance, hotspot & threshold diagnostics",
  },
  "/planner": {
    title: "Reduction Planner",
    subtitle: "Interactive abatement levers & decarbonization trajectory",
  },
  "/reports": {
    title: "Reports & Audit Exports",
    subtitle: "Authorized GHG inventory packs with formula-safe CSV & JSON",
  },
  "/settings": {
    title: "Platform Settings",
    subtitle:
      "Organization profile, emission factors, RBAC members & preferences",
  },
};

export function Header({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isDemoMode,
    authUser,
    can,
    logout,
    organizations,
    currentOrganization,
    setOrganizationId,
    periodId,
    setPeriodId,
    openAddActivityModal,
    startGuidedDemo,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    refreshWorkspace,
    resetDemoWorkspace,
  } = useEcoTracker();

  const [openMenu, setOpenMenu] = useState<{
    type: "notif" | "profile" | null;
    path: string;
  }>({ type: null, path: pathname });

  const notifOpen = openMenu.type === "notif" && openMenu.path === pathname;
  const profileOpen = openMenu.type === "profile" && openMenu.path === pathname;

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        notifRef.current &&
        !notifRef.current.contains(e.target as Node) &&
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setOpenMenu({ type: null, path: pathname });
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [pathname]);

  const meta = PAGE_HEADINGS[pathname] ?? PAGE_HEADINGS["/"];
  const displayName = authUser?.name ?? settings.auditorName;
  const displayEmail = authUser?.email ?? settings.auditorEmail;
  const displayRole = authUser?.role ?? "DEMO VIEWER";
  const firstName = displayName.split(" ")[0] || "User";
  const canCreateActivity = can("activity:create");

  return (
    <header className="no-print sticky top-0 z-30 border-b border-emerald-500/15 bg-[#060b09]/85 px-4 py-3.5 backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Left: Welcome Heading */}
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="mt-0.5 inline-flex rounded-xl border border-emerald-500/20 bg-[#0b1511] p-2 text-emerald-200 hover:bg-emerald-500/10 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                {pathname === "/" ? `${meta.title}, ${firstName}` : meta.title}
              </h1>
              <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                {isDemoMode
                  ? "Read-Only Demo"
                  : currentOrganization.isDemo
                    ? "Seeded Demo Org"
                    : "Authenticated"}
              </span>
            </div>
            <p className="text-xs text-emerald-100/60">{meta.subtitle}</p>
          </div>
        </div>

        {/* Right: Selectors & Utility Menus */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Organization Selector */}
          <div className="relative flex items-center">
            <Building2 className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-emerald-400" />
            <select
              aria-label="Select organization"
              value={currentOrganization.id}
              onChange={(e) => void setOrganizationId(e.target.value)}
              className="h-9 max-w-[230px] cursor-pointer appearance-none rounded-xl border border-emerald-500/20 bg-[#0b1511] pl-8 pr-8 text-xs font-medium text-emerald-50 transition hover:border-emerald-400/40 focus:border-emerald-400 focus:outline-none"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-emerald-200/60" />
          </div>

          {/* Reporting Period Selector */}
          <div className="relative flex items-center">
            <CalendarRange className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-emerald-400" />
            <select
              aria-label="Select reporting period"
              value={periodId}
              onChange={(e) => setPeriodId(e.target.value as ReportingPeriodId)}
              className="h-9 cursor-pointer appearance-none rounded-xl border border-emerald-500/20 bg-[#0b1511] pl-8 pr-8 text-xs font-medium text-emerald-50 transition hover:border-emerald-400/40 focus:border-emerald-400 focus:outline-none"
            >
              {REPORTING_PERIODS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.shortLabel}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-emerald-200/60" />
          </div>

          {/* Start Guided Demo Button */}
          {!isDemoMode && (
            <button
              type="button"
              onClick={() => {
                router.push("/");
                startGuidedDemo();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-300" />
              <span className="hidden sm:inline">Start Guided Demo</span>
              <span className="sm:hidden">Tour</span>
            </button>
          )}

          {/* Quick Add Activity Button */}
          {canCreateActivity && (
            <button
              type="button"
              onClick={() => openAddActivityModal()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 text-xs font-semibold text-emerald-950 shadow-[0_0_20px_-5px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Add Activity</span>
            </button>
          )}

          {/* Notifications Dropdown */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => ({
                  type:
                    prev.type === "notif" && prev.path === pathname
                      ? null
                      : "notif",
                  path: pathname,
                }))
              }
              aria-label="Notifications"
              aria-expanded={notifOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/20 bg-[#0b1511] text-emerald-100/80 transition hover:border-emerald-400/40 hover:text-white"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-400 px-1 font-mono text-[10px] font-bold text-emerald-950">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0a1410] shadow-2xl sm:w-96">
                <div className="flex items-center justify-between border-b border-emerald-500/15 px-4 py-3">
                  <span className="text-xs font-semibold text-white">
                    Plant Alerts &amp; Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => void markAllNotificationsRead()}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300 hover:text-emerald-200"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 divide-y divide-emerald-500/10 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-emerald-100/50">
                      No notifications for this organization.
                    </p>
                  ) : (
                    notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          void markNotificationRead(item.id);
                          setOpenMenu({ type: null, path: pathname });
                          if (!isDemoMode) {
                            router.push(item.href);
                          }
                        }}
                        className={cn(
                          "flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-emerald-500/[0.07]",
                          !item.read && "bg-emerald-500/[0.04]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-emerald-50">
                            {item.title}
                          </span>
                          {!item.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                          )}
                        </div>
                        <p className="text-[11px] leading-relaxed text-emerald-100/65">
                          {item.description}
                        </p>
                        <span className="text-[10px] text-emerald-300/60">
                          {item.timestamp}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu((prev) => ({
                  type:
                    prev.type === "profile" && prev.path === pathname
                      ? null
                      : "profile",
                  path: pathname,
                }))
              }
              aria-label="Profile menu"
              aria-expanded={profileOpen}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-emerald-500/20 bg-[#0b1511] px-2.5 text-xs font-medium text-emerald-50 transition hover:border-emerald-400/40"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-500/20 text-[11px] font-bold text-emerald-300">
                {displayName
                  .split(" ")
                  .map((s) => s[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <span className="hidden sm:inline">{firstName}</span>
              <ChevronDown className="h-3.5 w-3.5 text-emerald-200/60" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#0a1410] p-2 shadow-2xl">
                <div className="border-b border-emerald-500/15 px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <UserCircle2 className="h-8 w-8 text-emerald-400" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">
                        {displayName}
                      </p>
                      <p className="truncate text-[11px] text-emerald-100/60">
                        {displayEmail}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 rounded-lg bg-emerald-950/50 px-2 py-1 text-[10px] font-medium text-emerald-300/85">
                    Role: {displayRole}
                  </p>
                </div>

                <div className="mt-1.5 space-y-1">
                  {isDemoMode ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          resetDemoWorkspace();
                          setOpenMenu({ type: null, path: pathname });
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-emerald-100/80 transition hover:bg-emerald-500/10 hover:text-white"
                      >
                        <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
                        Reset Demo Filters
                      </button>
                      <Link
                        href="/login"
                        onClick={() =>
                          setOpenMenu({ type: null, path: pathname })
                        }
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-emerald-300 transition hover:bg-emerald-500/10"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        Sign In to Organization
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/settings"
                        onClick={() =>
                          setOpenMenu({ type: null, path: pathname })
                        }
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-emerald-100/80 transition hover:bg-emerald-500/10 hover:text-white"
                      >
                        <Settings className="h-3.5 w-3.5 text-emerald-400" />
                        Workspace &amp; Access Settings
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          void refreshWorkspace();
                          setOpenMenu({ type: null, path: pathname });
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-emerald-100/80 transition hover:bg-emerald-500/10 hover:text-white"
                      >
                        <RefreshCw className="h-3.5 w-3.5 text-emerald-400" />
                        Sync Workspace Data
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenu({ type: null, path: pathname });
                          void logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-rose-200/90 transition hover:bg-rose-500/10"
                      >
                        <LogOut className="h-3.5 w-3.5 text-rose-400" />
                        Sign Out
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
