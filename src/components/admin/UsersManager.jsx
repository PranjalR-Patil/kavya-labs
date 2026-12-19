"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  UserPlus,
  Edit3,
  UserX,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import UserAvatar from "@/components/UserAvatar";
import { ROLE_LABELS, USER_ROLES } from "@/lib/roles";

function formatDate(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "—";
  }
}

export default function UsersManager({ currentAdminEmail }) {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("created_desc");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [banner, setBanner] = useState(null); // { type: "success" | "error", text: string }

  // Create/Edit modal state
  const [modalMode, setModalMode] = useState(null); // "create" | "edit" | null
  const [editingUser, setEditingUser] = useState(null);
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    role: "viewer",
    status: "active",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Deactivate / Reactivate confirmation modal
  const [confirmUser, setConfirmUser] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        search,
        role: roleFilter,
        status: statusFilter,
        sort,
        page: String(page),
        limit: "8",
      });
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to load users.");
      }
      setUsers(json.users || []);
      setTotal(json.total || 0);
      setTotalPages(json.totalPages || 1);
    } catch (err) {
      setError(err.message || "Unable to fetch users.");
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, sort, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  function openCreateModal() {
    setModalMode("create");
    setEditingUser(null);
    setFormValues({ name: "", email: "", role: "viewer", status: "active" });
    setFormErrors({});
  }

  function openEditModal(user) {
    setModalMode("edit");
    setEditingUser(user);
    setFormValues({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "viewer",
      status: user.status || "active",
    });
    setFormErrors({});
  }

  function closeModal() {
    if (submitting) return;
    setModalMode(null);
    setEditingUser(null);
    setFormErrors({});
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const errors = {};
    if (!formValues.name || formValues.name.trim().length < 2) {
      errors.name = "Full name must be at least 2 characters.";
    }
    if (modalMode === "create") {
      if (
        !formValues.email ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())
      ) {
        errors.email = "Please enter a valid email address.";
      }
    }
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSubmitting(true);
    setFormErrors({});
    setBanner(null);

    try {
      const isCreate = modalMode === "create";
      const url = isCreate
        ? "/api/admin/users"
        : `/api/admin/users/${editingUser.id}`;
      const method = isCreate ? "POST" : "PATCH";
      const payload = isCreate
        ? formValues
        : {
            name: formValues.name,
            role: formValues.role,
            status: formValues.status,
          };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        if (json.fieldErrors) setFormErrors(json.fieldErrors);
        throw new Error(json.message || "Operation failed.");
      }

      setBanner({ type: "success", text: json.message });
      setModalMode(null);
      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      setFormErrors((prev) => ({ ...prev, form: err.message }));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusToggle() {
    if (!confirmUser || confirmLoading) return;
    setConfirmLoading(true);
    setBanner(null);

    const nextStatus =
      confirmUser.status === "deactivated" ? "active" : "deactivated";

    try {
      const res = await fetch(`/api/admin/users/${confirmUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to update account status.");
      }
      setBanner({ type: "success", text: json.message });
      setConfirmUser(null);
      await fetchUsers();
    } catch (err) {
      setBanner({ type: "error", text: err.message });
      setConfirmUser(null);
    } finally {
      setConfirmLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage Google-authenticated accounts, role permissions, and account
            status ({total} total).
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0b1220] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#16233b]"
        >
          <UserPlus className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          Add User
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
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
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
            placeholder="Search name or email..."
            aria-label="Search users by name or email"
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm text-[#0b1220] placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by role"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b1220] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="analyst">Analyst</option>
          <option value="viewer">Viewer</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by account status"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b1220] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="deactivated">Deactivated</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          aria-label="Sort users"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-[#0b1220] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        >
          <option value="created_desc">Newest joined</option>
          <option value="created_asc">Oldest joined</option>
          <option value="last_login_desc">Recent sign-in</option>
          <option value="name_asc">Name (A–Z)</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-emerald-600" />
            Loading users...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-700">{error}</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-semibold text-[#0b1220]">
              No users match your current filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search query or adjusting the role/status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5">Last Sign-In</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u.email === currentAdminEmail;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            src={u.image}
                            name={u.name}
                            email={u.email}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#0b1220]">
                              {u.name}
                              {isSelf && (
                                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.role === "admin"
                              ? "bg-[#0b1220] text-emerald-300"
                              : u.role === "analyst"
                              ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {ROLE_LABELS[u.role] || u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.status === "deactivated"
                              ? "bg-rose-50 text-rose-700 ring-1 ring-rose-200"
                              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.status === "deactivated"
                                ? "bg-rose-500"
                                : "bg-emerald-500"
                            }`}
                          />
                          {u.status === "deactivated" ? "Deactivated" : "Active"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {formatDate(u.lastLoginAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isSelf && u.status === "active"}
                            onClick={() => setConfirmUser(u)}
                            title={
                              isSelf
                                ? "You cannot deactivate your own account"
                                : undefined
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                              u.status === "deactivated"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                          >
                            {u.status === "deactivated" ? (
                              <>
                                <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Activate
                              </>
                            ) : (
                              <>
                                <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                Deactivate
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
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

      {/* Create / Edit Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2
                id="user-modal-title"
                className="font-display text-lg font-bold text-[#0b1220]"
              >
                {modalMode === "create" ? "Add User" : "Edit User"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              {formErrors.form && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                >
                  {formErrors.form}
                </div>
              )}

              <div>
                <label
                  htmlFor="user-name"
                  className="block text-xs font-semibold text-[#0b1220]"
                >
                  Full name
                </label>
                <input
                  id="user-name"
                  type="text"
                  value={formValues.name}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, name: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="user-email"
                  className="block text-xs font-semibold text-[#0b1220]"
                >
                  Google Email
                </label>
                <input
                  id="user-email"
                  type="email"
                  disabled={modalMode === "edit"}
                  value={formValues.email}
                  onChange={(e) =>
                    setFormValues((v) => ({ ...v, email: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 disabled:text-slate-500 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                />
                {formErrors.email && (
                  <p className="mt-1 text-xs text-rose-600">{formErrors.email}</p>
                )}
                {modalMode === "create" && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Authentication uses Google OAuth — no local password is
                    created or stored.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="user-role"
                    className="block text-xs font-semibold text-[#0b1220]"
                  >
                    Role
                  </label>
                  <select
                    id="user-role"
                    value={formValues.role}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, role: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  >
                    {USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="user-status"
                    className="block text-xs font-semibold text-[#0b1220]"
                  >
                    Account status
                  </label>
                  <select
                    id="user-status"
                    value={formValues.status}
                    onChange={(e) =>
                      setFormValues((v) => ({ ...v, status: e.target.value }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  >
                    <option value="active">Active</option>
                    <option value="deactivated">Deactivated</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0b1220] px-4 py-2 text-sm font-semibold text-white hover:bg-[#16233b] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {modalMode === "create" ? "Create User" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Deactivate / Reactivate */}
      {confirmUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-status-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="confirm-status-title"
              className="font-display text-lg font-bold text-[#0b1220]"
            >
              {confirmUser.status === "deactivated"
                ? "Reactivate Account?"
                : "Deactivate Account?"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {confirmUser.status === "deactivated"
                ? `Reactivating ${confirmUser.email} will restore their ability to sign in and access permitted routes.`
                : `Deactivating ${confirmUser.email} preserves their record but immediately blocks them from signing in or accessing protected routes.`}
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={confirmLoading}
                onClick={() => setConfirmUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmLoading}
                onClick={handleStatusToggle}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                  confirmUser.status === "deactivated"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {confirmLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {confirmUser.status === "deactivated"
                  ? "Confirm Reactivate"
                  : "Confirm Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
