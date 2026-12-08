"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Compass,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { ClientApiError, apiRequest } from "@/lib/api/client";

const DEMO_HINTS = [
  {
    label: "Owner (EcoForge + Kaveri)",
    email: "kritika@ecoforge-demo.in",
    role: "OWNER",
  },
  {
    label: "Admin (EcoForge)",
    email: "admin@ecoforge-demo.in",
    role: "ADMIN",
  },
  {
    label: "Analyst (EcoForge)",
    email: "analyst@ecoforge-demo.in",
    role: "ANALYST",
  },
  {
    label: "Viewer (Read-Only)",
    email: "viewer@ecoforge-demo.in",
    role: "VIEWER",
  },
  {
    label: "Owner (Vindhya Isolated)",
    email: "owner@vindhya-demo.in",
    role: "OWNER",
  },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [health, setHealth] = useState<{
    databaseConfigured: boolean;
    demoModeEnabled: boolean;
  } | null>(null);

  useEffect(() => {
    void apiRequest<{
      databaseConfigured: boolean;
      demoModeEnabled: boolean;
    }>("/api/health")
      .then(setHealth)
      .catch(() => {
        setHealth({ databaseConfigured: false, demoModeEnabled: true });
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Enter both your work email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });
      const safeTarget =
        nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      router.replace(safeTarget);
    } catch (err) {
      if (err instanceof ClientApiError) {
        setError(err.message);
      } else {
        setError("Unable to sign in. Verify server and database status.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/35 bg-gradient-to-br from-emerald-500/25 via-emerald-600/20 to-emerald-950 shadow-[0_0_24px_-4px_rgba(16,185,129,0.55)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6 text-emerald-300"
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
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white">
            Sign in to EcoTracker
          </h1>
          <p className="mt-1 text-xs text-emerald-100/65">
            Industrial Carbon Accounting &amp; Tenant-Isolated Sustainability Platform
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-b from-[#0d1713]/95 to-[#09100d]/95 p-6 shadow-2xl">
          {health && !health.databaseConfigured && (
            <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              PostgreSQL is not configured in this environment (`DATABASE_URL`
              missing). Configure PostgreSQL or launch the{" "}
              <Link href="/demo" className="font-semibold underline">
                Read-Only Demo Sandbox
              </Link>
              .
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400/70" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.in"
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-emerald-100/30 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-emerald-100/85"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400/70" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-emerald-500/20 bg-[#060c09] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder:text-emerald-100/30 focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-[0_0_24px_-4px_rgba(16,185,129,0.65)] transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-emerald-500/15 pt-4">
            <Link
              href="/demo"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-300" />
              Launch Read-Only Demo Sandbox (No Login Required)
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Seeded Role Pre-fill Helper (shown only when ALLOW_DEMO_MODE=true) */}
        {health?.demoModeEnabled && (
          <div className="rounded-2xl border border-emerald-500/15 bg-[#08110d] p-4 text-xs">
            <div className="mb-2 flex items-center gap-1.5 font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Seeded Evaluation Accounts (Demo Mode)
            </div>
            <p className="mb-3 text-[11px] text-emerald-100/60">
              Click an account to prefill its email (uses your configured{" "}
              <code className="font-mono text-emerald-300">DEMO_SEED_PASSWORD</code>{" "}
              from <code className="font-mono text-emerald-300">.env</code>).
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {DEMO_HINTS.map((hint) => (
                <button
                  key={hint.email}
                  type="button"
                  onClick={() => setEmail(hint.email)}
                  className="flex items-center justify-between rounded-lg border border-emerald-500/15 bg-[#0b1511] px-2.5 py-1.5 text-left text-[11px] text-emerald-100/80 transition hover:border-emerald-400/40 hover:text-white"
                >
                  <span className="truncate">{hint.label}</span>
                  <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] text-emerald-300">
                    {hint.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-xs text-emerald-200">
          Loading authentication...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
