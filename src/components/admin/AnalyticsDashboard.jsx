"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import {
  Download,
  RefreshCw,
  AlertCircle,
  Database,
  ShieldCheck,
  Activity,
} from "lucide-react";

const ROLE_COLORS = ["#0b1220", "#0284c7", "#10b981"];
const STATUS_COLORS = ["#10b981", "#e11d48"];

function ChartEmptyState({ message }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 text-center text-xs text-slate-500">
      {message}
    </div>
  );
}

export default function AnalyticsDashboard() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async (selectedRange) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/analytics?range=${selectedRange}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to load analytics.");
      }
      setData(json);
    } catch (err) {
      setError(err.message || "Unable to fetch analytics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/analytics?range=${range}`, { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.ok) {
          throw new Error(json.message || "Failed to load analytics.");
        }
        setData(json);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to fetch analytics.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  function handleExportCsv() {
    if (!data?.growthSeries?.length) return;
    const headers = ["Date", "New Users", "Sign-Ins", "Inquiries"];
    const rows = data.growthSeries.map((row) => [
      row.date,
      row.newUsers,
      row.signIns,
      row.inquiries,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kavya-labs-analytics-${range}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const summary = data?.summary || {};
  const growthSeries = data?.growthSeries || [];
  const featureUsage = data?.featureUsage || [];
  const roleDistribution = data?.roleDistribution || [];
  const statusDistribution = data?.statusDistribution || [];
  const dayActivity = data?.dayHourActivity || [];
  const health = data?.systemHealth || {};

  const hasDayActivity = dayActivity.some((d) => d.events > 0);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
            Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Real user growth, sign-in trends, and feature usage from MongoDB
            Atlas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Date range filter"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
          >
            {[
              { id: "7d", label: "7D" },
              { id: "30d", label: "30D" },
              { id: "90d", label: "90D" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  range === opt.id
                    ? "bg-[#0b1220] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => fetchAnalytics(range)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Refresh
          </button>

          <button
            type="button"
            disabled={!growthSeries.length}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1220] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#16233b] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Summary strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Registered Users", value: summary.totalUsers ?? 0 },
          { label: "Active Accounts", value: summary.activeUsers ?? 0 },
          { label: `New Users (${range.toUpperCase()})`, value: summary.newUsersInRange ?? 0 },
          { label: `Sign-Ins (${range.toUpperCase()})`, value: summary.signInsInRange ?? 0 },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {item.label}
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#0b1220]">
              {loading ? "—" : item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Line chart: User growth & sign-in trends */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8">
          <h2 className="font-display text-base font-bold text-[#0b1220]">
            User Growth &amp; Sign-In Trends
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Daily new registrations, Google sign-ins, and inquiry submissions.
          </p>
          <div className="mt-5 h-72 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-100" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={growthSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="newUsers"
                    name="New Users"
                    stroke="#0b1220"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="signIns"
                    name="Sign-Ins"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="inquiries"
                    name="Inquiries"
                    stroke="#0284c7"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Donut chart: Role & Status distribution */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4">
          <h2 className="font-display text-base font-bold text-[#0b1220]">
            Role &amp; Status Distribution
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Breakdown of current user accounts.
          </p>

          {loading ? (
            <div className="mt-5 h-72 animate-pulse rounded-xl bg-slate-100" />
          ) : roleDistribution.length === 0 ? (
            <div className="mt-5">
              <ChartEmptyState message="No user records found yet." />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roleDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {roleDistribution.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={ROLE_COLORS[idx % ROLE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-600">
                  Account Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {statusDistribution.map((s, idx) => (
                    <span
                      key={s.key}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            STATUS_COLORS[idx % STATUS_COLORS.length],
                        }}
                      />
                      {s.name}: {s.value}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Bar chart: Feature usage */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="font-display text-base font-bold text-[#0b1220]">
            Feature Usage Comparison
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Non-sensitive events recorded across application features.
          </p>
          <div className="mt-5 h-64 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-100" />
            ) : featureUsage.length === 0 ? (
              <ChartEmptyState message="No feature usage events recorded in this date range yet." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureUsage}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar
                    dataKey="events"
                    name="Events"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* Activity by day + Real System Health */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="font-display text-base font-bold text-[#0b1220]">
            Activity by Day of Week (UTC)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Timestamped activity distribution across the selected range.
          </p>
          <div className="mt-4 h-44 w-full">
            {loading ? (
              <div className="h-full animate-pulse rounded-xl bg-slate-100" />
            ) : !hasDayActivity ? (
              <ChartEmptyState message="Insufficient timestamped activity data in this range." />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dayActivity}>
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar dataKey="events" name="Events" fill="#0b1220" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              Measured System Health
            </h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="flex items-center gap-1 text-slate-500">
                  <Database className="h-3.5 w-3.5 text-emerald-600" />
                  MongoDB Ping
                </span>
                <p className="mt-1 font-semibold text-[#0b1220]">
                  {health.mongodbStatus || "unknown"}
                  {typeof health.pingLatencyMs === "number"
                    ? ` • ${health.pingLatencyMs} ms`
                    : ""}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <span className="flex items-center gap-1 text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  OAuth Status
                </span>
                <p className="mt-1 font-semibold text-[#0b1220]">
                  {health.googleAuthConfigured ? "Configured" : "Not configured"}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
