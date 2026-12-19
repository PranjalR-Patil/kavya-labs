/**
 * Centralized role and account-status definitions for Kavya Labs.
 *
 * Roles:
 * - admin: Full access to user management, role assignments, analytics, audit logs, and settings.
 * - analyst: Access to dashboard overview and analytics/reports.
 * - viewer: Read-only access to permitted dashboard overview information.
 */

export const USER_ROLES = ["admin", "analyst", "viewer"];

export const ACCOUNT_STATUSES = ["active", "deactivated"];

export const ROLE_LABELS = {
  admin: "Admin",
  analyst: "Analyst",
  viewer: "Viewer",
};

export const ROLE_DESCRIPTIONS = {
  admin: "Manage users, roles, audit logs, and administrative settings.",
  analyst: "Access analytics, feature usage metrics, and report exports.",
  viewer: "Read-only access to permitted dashboard overview information.",
};

export const STATUS_LABELS = {
  active: "Active",
  deactivated: "Deactivated",
};

export const AUDIT_ACTIONS = [
  "user_created",
  "user_updated",
  "role_changed",
  "account_activated",
  "account_deactivated",
  "inquiry_status_updated",
  "settings_updated",
];

export const INQUIRY_STATUSES = ["new", "in_review", "resolved"];

/**
 * Normalizes legacy role values (e.g. Week 2's "member") to valid Week 3 roles.
 */
export function normalizeRole(role) {
  if (USER_ROLES.includes(role)) {
    return role;
  }
  return "viewer";
}

export function normalizeStatus(status) {
  if (ACCOUNT_STATUSES.includes(status)) {
    return status;
  }
  return "active";
}

/**
 * Returns true if the given email is listed in the server-side ADMIN_EMAILS env var.
 */
export function isBootstrapAdminEmail(email) {
  if (!email || typeof email !== "string") return false;
  const raw = process.env.ADMIN_EMAILS || "";
  if (!raw.trim()) return false;
  const normalized = email.trim().toLowerCase();
  const allowed = raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(normalized);
}

export function canAccessAdminDashboard(role) {
  return USER_ROLES.includes(normalizeRole(role));
}

export function canManageUsers(role) {
  return role === "admin";
}

export function canAccessAnalytics(role) {
  return role === "admin" || role === "analyst";
}

export function canAccessAuditLogs(role) {
  return role === "admin";
}

export function canManageSettings(role) {
  return role === "admin";
}
