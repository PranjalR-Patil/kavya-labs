"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ClipboardList,
  RefreshCw,
} from "lucide-react";
import { AUDIT_ACTIONS } from "@/lib/roles";

const ACTION_BADGE_MAP = {
  user_created: { label: "User Created", style: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  user_updated: { label: "User Updated", style: "bg-sky-50 text-sky-700 ring-sky-200" },
  role_changed: { label: "Role Changed", style: "bg-indigo-50 text-indigo-700 ring-indigo-200" },
  account_activated: { label: "Account Activated", style: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  account_deactivated: { label: "Account Deactivated", style: "bg-rose-50 text-rose-700 ring-rose-200" },
  inquiry_status_updated: { label: "Inquiry Status Updated", style: "bg-teal-50 text-teal-700 ring-teal-200" },
  settings_updated: { label: "Settings Updated", style: "bg-amber-50 text-amber-800 ring-amber-200" },
};

function formatDetails(details) {
  if (!details || typeof details !== "object") return "—";
  const entries = Object.entries(details);
  if (entries.length === 0) return "—";
  return entries
    .map(([k, v]) => `${k}: ${typeof v === "object" ? JSON.stringify(v) : String(v)}`)
    .join(" • ");
}

export default function AuditLogsViewer() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionFilter, setActionFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLogs = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        action: actionFilter,
        search,
        page: String(page),
        limit: "15",
      });
      const res = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to load audit logs.");
      }
      setLogs(json.logs || []);
      setTotal(json.total || 0);
      setTotalPages(json.totalPages || 1);
    } catch (err) {
      setError(err.message || "Unable to fetch audit logs.");
    } finally {
      setLoading(false);
    }
  }, [actionFilter, search, page]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      action: actionFilter,
      search,
      page: String(page),
      limit: "15",
    });
    fetch(`/api/admin/audit-logs?${params.toString()}`, { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.ok) {
          throw new Error(json.message || "Failed to load audit logs.");
        }
        setLogs(json.logs || []);
        setTotal(json.total || 0);
        setTotalPages(json.totalPages || 1);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to fetch audit logs.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [actionFilter, search, page]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Immutable trail of administrative actions ({total} entries).
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadLogs(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search actor or target email..."
            aria-label="Search audit logs"
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by audit action"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="all">All actions</option>
          {AUDIT_ACTIONS.map((act) => (
            <option key={act} value={act}>
              {ACTION_BADGE_MAP[act]?.label || act}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            Loading audit logs...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-700">{error}</div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <ClipboardList className="h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-[#0b1220]">
              No audit log entries found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Administrative changes to users, roles, or settings will be
              recorded here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Actor</th>
                  <th className="px-5 py-3.5">Target</th>
                  <th className="px-5 py-3.5">Details</th>
                  <th className="px-5 py-3.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const badge = ACTION_BADGE_MAP[log.action] || {
                    label: log.action,
                    style: "bg-slate-100 text-slate-700 ring-slate-200",
                  };
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">
                        <p className="font-medium text-[#0b1220]">
                          {log.actorName || "Admin"}
                        </p>
                        <p className="text-slate-500">{log.actorEmail || "—"}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {log.targetEmail || log.targetId || "—"}
                      </td>
                      <td className="max-w-xs truncate px-5 py-3.5 text-xs text-slate-600">
                        {formatDetails(log.details)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-600">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
