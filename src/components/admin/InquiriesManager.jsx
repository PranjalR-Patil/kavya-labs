"use client";

import { useEffect, useState } from "react";
import {
  Search,
  Inbox,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { INQUIRY_TYPES } from "@/lib/validation";
import { INQUIRY_STATUSES } from "@/lib/roles";

const TYPE_LABEL_MAP = Object.fromEntries(
  INQUIRY_TYPES.map((item) => [item.value, item.label])
);

const STATUS_BADGE = {
  new: {
    label: "New",
    classes: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  in_review: {
    label: "In Review",
    classes: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  resolved: {
    label: "Resolved",
    classes: "bg-slate-100 text-slate-700 ring-slate-200",
  },
};

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
}

export default function InquiriesManager({ userRole }) {
  const canEditStatus = userRole === "admin";

  const [inquiries, setInquiries] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [refreshTick, setRefreshTick] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({
      search,
      status: statusFilter,
      inquiryType: typeFilter,
      page: String(page),
      limit: "10",
    });

    fetch(`/api/admin/inquiries?${params.toString()}`, { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.ok) {
          throw new Error(json.message || "Failed to load inquiries.");
        }
        setInquiries(json.inquiries || []);
        setTotal(json.total || 0);
        setTotalPages(json.totalPages || 1);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to fetch inquiries.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, statusFilter, typeFilter, page, refreshTick]);

  async function handleStatusChange(id, nextStatus) {
    if (!canEditStatus || updatingId) return;
    setUpdatingId(id);
    setBanner(null);

    try {
      const res = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to update inquiry status.");
      }

      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? json.inquiry : item))
      );
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(json.inquiry);
      }
      setBanner({ type: "success", text: json.message });
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
            Lead Inquiries
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Submissions captured from the Week 1 landing page contact form (
            {total} total).
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setRefreshTick((t) => t + 1);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </button>
      </div>

      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={`flex items-start justify-between gap-3 rounded-xl border p-4 text-sm ${
            banner.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <div className="flex items-start gap-2.5">
            {banner.type === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="rounded p-1 hover:bg-black/5"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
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
            placeholder="Search name, email, or company..."
            aria-label="Search inquiries"
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-[#0b1220] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by inquiry status"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b1220] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="all">All statuses</option>
          <option value="new">New</option>
          <option value="in_review">In Review</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by area of interest"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b1220] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="all">All areas of interest</option>
          {INQUIRY_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            Loading inquiries...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-700">{error}</div>
        ) : inquiries.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Inbox className="h-8 w-8 text-slate-400" aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-[#0b1220]">
              No inquiries found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Submissions from the landing page contact form will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Lead</th>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Area of Interest</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map((inq) => {
                  const badge = STATUS_BADGE[inq.status] || STATUS_BADGE.new;
                  return (
                    <tr key={inq.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0b1220]">
                          {inq.fullName}
                        </p>
                        <p className="text-xs text-slate-500">{inq.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                        {inq.company}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {TYPE_LABEL_MAP[inq.inquiryType] || inq.inquiryType}
                      </td>
                      <td className="px-5 py-3.5">
                        {canEditStatus ? (
                          <select
                            value={inq.status}
                            disabled={updatingId === inq.id}
                            onChange={(e) =>
                              handleStatusChange(inq.id, e.target.value)
                            }
                            aria-label={`Update status for ${inq.fullName}`}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0b1220] focus:border-emerald-600 focus:outline-none disabled:opacity-50"
                          >
                            {INQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {STATUS_BADGE[st]?.label || st}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${badge.classes}`}
                          >
                            {badge.label}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                        {formatDate(inq.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(inq)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </button>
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

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inquiry-detail-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="inquiry-detail-title"
                  className="font-display text-lg font-bold text-[#0b1220]"
                >
                  {selectedInquiry.fullName}
                </h2>
                <p className="text-xs text-slate-500">
                  {selectedInquiry.email} • {selectedInquiry.company}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  {TYPE_LABEL_MAP[selectedInquiry.inquiryType] ||
                    selectedInquiry.inquiryType}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 font-semibold ring-1 ${
                    (STATUS_BADGE[selectedInquiry.status] || STATUS_BADGE.new)
                      .classes
                  }`}
                >
                  {(STATUS_BADGE[selectedInquiry.status] || STATUS_BADGE.new).label}
                </span>
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-slate-500">
                  {formatDate(selectedInquiry.createdAt)}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Message
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#0b1220]">
                  {selectedInquiry.message}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="rounded-xl bg-[#0b1220] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16233b]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
