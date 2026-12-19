import { auth } from "@/auth";
import { isMongoConfigured } from "@/lib/mongodb";
import { getUserByEmail } from "@/lib/users";
import { isBootstrapAdminEmail, normalizeRole, USER_ROLES } from "@/lib/roles";

/**
 * Server-side authorization helper for protected pages and API routes.
 * Re-reads the user's current role and account status from MongoDB so
 * deactivations and role updates take effect immediately.
 */
export async function getVerifiedSessionUser() {
  const session = await auth();
  if (!session?.user?.email) {
    return { status: 401, error: "Authentication required.", user: null };
  }

  let dbUser = null;
  if (isMongoConfigured()) {
    try {
      dbUser = await getUserByEmail(session.user.email);
    } catch {
      dbUser = null;
    }
  }

  if (dbUser && dbUser.status === "deactivated") {
    return {
      status: 403,
      error: "Your account has been deactivated by an administrator.",
      code: "ACCOUNT_DEACTIVATED",
      user: null,
    };
  }

  const email = (dbUser?.email || session.user.email).toLowerCase();
  const role = isBootstrapAdminEmail(email)
    ? "admin"
    : normalizeRole(dbUser?.role || session.user.role);

  return {
    status: 200,
    user: {
      id: dbUser?.id || session.user.id || null,
      email,
      name: dbUser?.name || session.user.name || email.split("@")[0],
      image: dbUser?.image || session.user.image || null,
      role,
      status: dbUser?.status || "active",
      createdAt: dbUser?.createdAt || null,
      lastLoginAt: dbUser?.lastLoginAt || null,
    },
  };
}

/**
 * Enforces authentication and role membership on server-side API endpoints.
 */
export async function requireApiRole(allowedRoles = USER_ROLES) {
  const result = await getVerifiedSessionUser();
  if (!result.user) {
    return {
      ok: false,
      status: result.status,
      message: result.error,
      code: result.code || "UNAUTHORIZED",
    };
  }

  if (!allowedRoles.includes(result.user.role)) {
    return {
      ok: false,
      status: 403,
      message: "You do not have permission to perform this action.",
      code: "FORBIDDEN",
    };
  }

  return {
    ok: true,
    user: result.user,
  };
}
