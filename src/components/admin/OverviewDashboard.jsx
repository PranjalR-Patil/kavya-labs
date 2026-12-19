"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserPlus,
  LogIn,
  Activity,
  RefreshCw,
  AlertCircle,
  Database,
  ShieldCheck,
  ArrowRight,
  ClipboardList,
} from "lucide-react";

function StatCard({ title, value, subtitle, icon: Icon, accent = "emerald" }) {
  const accentClasses =
    accent === "navy"
      ? "bg-[#0b1220] text-emerald-400"
      : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_2px_10px_rgba(11,18,32,0.03)]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
        <span
          className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${accentClasses}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0b1220]">
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

const ACTION_LABELS = {
  user_created: "Created user",
  user_updated: "Updated user",
  role_changed: "Changed role",
  account_activated: "Activated account",
  account_deactivated: "Deactivated account",
  inquiry_status_updated: "Updated inquiry status",
  settings_updated: "Updated settings",
};

export default function OverviewDashboard({ userRole }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to load dashboard overview.");
      }
      setData(json);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.ok) {
          throw new Error(json.message || "Failed to load dashboard overview.");
        }
        setData(json);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-900"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
          <div>
            <h2 className="font-semibold">Unable to load dashboard overview</h2>
            <p className="mt-1 text-sm text-rose-800">{error}</p>
            <button
              type="button"
              onClick={loadOverview}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const summary = data?.summary || {};
  const health = data?.systemHealth || {};
  const roles = data?.roleDistribution || [];
  const auditLogs = data?.recentAuditLogs || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live metrics from MongoDB Atlas for the past 30 days.
          </p>
        </div>
        <button
          type="button"
          onClick={loadOverview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={summary.totalUsers ?? 0}
          subtitle="Registered in kavya_labs.users"
          icon={Users}
          accent="navy"
        />
        <StatCard
          title="Active Users"
          value={summary.activeUsers ?? 0}
          subtitle={`${summary.deactivatedUsers ?? 0} deactivated accounts`}
          icon={UserCheck}
        />
        <StatCard
          title="New Users (30d)"
          value={summary.newUsersInRange ?? 0}
          subtitle="Accounts created in last 30 days"
          icon={UserPlus}
        />
        <StatCard
          title="Sign-Ins (30d)"
          value={summary.signInsInRange ?? 0}
          subtitle={`${summary.inquiriesInRange ?? 0} inquiries in last 30 days`}
          icon={LogIn}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Role Breakdown & Quick Links */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(11,18,32,0.03)] lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0b1220]">
              Users by Role
            </h2>
            {userRole === "admin" && (
              <Link
                href="/admin/users"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Manage Users
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {roles.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              No user records found yet.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {roles.map((r) => {
                const pct = summary.totalUsers
                  ? Math.round((r.value / summary.totalUsers) * 100)
                  : 0;
                return (
                  <div key={r.key}>
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700">{r.name}</span>
                      <span className="text-slate-500">
                        {r.value} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Real System Health */}
          <div className="mt-7 border-t border-slate-100 pt-5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Activity className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Live System Health
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <Database className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  MongoDB Atlas
                </div>
                <p className="mt-1 text-sm font-semibold capitalize text-[#0b1220]">
                  {health.mongodbStatus || "unknown"}
                  {typeof health.pingLatencyMs === "number"
                    ? ` (${health.pingLatencyMs} ms)`
                    : ""}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Google OAuth
                </div>
                <p className="mt-1 text-sm font-semibold text-[#0b1220]">
                  {health.googleAuthConfigured ? "Configured" : "Not configured"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Audit Activity or Role Guidance */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(11,18,32,0.03)] lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#0b1220]">
              {userRole === "admin" ? "Recent Audit Activity" : "Quick Navigation"}
            </h2>
            {userRole === "admin" && (
              <Link
                href="/admin/audit-logs"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                View All Logs
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          {userRole === "admin" ? (
            auditLogs.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
                <ClipboardList className="h-7 w-7 text-slate-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-slate-700">
                  No administrative audit events yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Actions such as creating users, changing roles, or updating
                  settings will appear here.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <li key={log.id} className="flex items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0b1220]">
                        {ACTION_LABELS[log.action] || log.action}
                        {log.targetEmail ? ` — ${log.targetEmail}` : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        By {log.actorEmail || "System"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                          })
                        : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="mt-5 space-y-3 text-sm text-slate-600">
              <p>
                You are signed in with the{" "}
                <strong className="capitalize text-[#0b1220]">{userRole}</strong>{" "}
                role.
              </p>
              {(userRole === "analyst" || userRole === "admin") && (
                <Link
                  href="/admin/analytics"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b1220] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#16233b]"
                >
                  Open Analytics &amp; Reports
                  <ArrowRight className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                </Link>
              )}
              {userRole === "viewer" && (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                  Viewer access provides read-only visibility into dashboard
                  overview metrics. Contact an administrator if you need Analyst
                  or Admin permissions.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
