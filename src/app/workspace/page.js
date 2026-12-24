import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ShieldCheck,
  Database,
  Mail,
  Calendar,
  ArrowLeft,
  CheckCircle2,
  UserCheck,
  LogOut,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UserAvatar from "@/components/UserAvatar";
import TasksManager from "@/components/TasksManager";
import { signOut } from "@/auth";
import { getVerifiedSessionUser } from "@/lib/adminAuth";
import { isMongoConfigured } from "@/lib/mongodb";
import { getUserByEmail } from "@/lib/users";
import { recordActivityEvent } from "@/lib/events";
import { ROLE_LABELS } from "@/lib/roles";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Workspace",
  description: "Authenticated Kavya Labs user workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

function formatTimestamp(isoString) {
  if (!isoString) return "Just now";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default async function WorkspacePage() {
  const verified = await getVerifiedSessionUser();

  if (!verified.user) {
    if (verified.code === "ACCOUNT_DEACTIVATED") {
      redirect("/sign-in?error=AccountDeactivated");
    }
    redirect("/sign-in?callbackUrl=/workspace");
  }

  let dbUser = null;
  let dbStatus = isMongoConfigured() ? "connected" : "not_configured";

  if (isMongoConfigured()) {
    try {
      dbUser = await getUserByEmail(verified.user.email);
      await recordActivityEvent({
        eventType: "page_view",
        feature: "workspace",
        userId: verified.user.id,
      });
    } catch {
      dbStatus = "unreachable";
    }
  }

  const displayName = dbUser?.name || verified.user.name || "Kavya Labs Member";
  const displayEmail = dbUser?.email || verified.user.email || "";
  const displayImage = dbUser?.image || verified.user.image || null;
  const displayRole = verified.user.role || "viewer";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 bg-slate-50/70 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to landing page
            </Link>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0b1220] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log Out
              </button>
            </form>
          </div>

          {/* Authenticated user profile card */}
          <section
            aria-label="User Profile"
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_30px_rgba(11,18,32,0.05)] sm:p-8"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <UserAvatar
                  src={displayImage}
                  name={displayName}
                  email={displayEmail}
                  size="lg"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
                      {displayName}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Authenticated
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                    <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    <span className="truncate">{displayEmail}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
                <p className="font-medium text-slate-500">Workspace Role</p>
                <p className="mt-0.5 font-semibold text-[#0b1220]">
                  {ROLE_LABELS[displayRole] || displayRole}
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  OAuth Provider
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0b1220]">
                  Google OAuth 2.0
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Session verified via Auth.js v5
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Database className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  MongoDB User Record
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0b1220]">
                  {dbUser ? "Synced in kavya_labs.users" : dbStatus === "not_configured" ? "Database not configured" : "Session-only"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {dbUser?.id ? `User ID: ${dbUser.id}` : "Repeated logins reuse the same record"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <Calendar className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Last Sign-In
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0b1220]">
                  {formatTimestamp(dbUser?.lastLoginAt)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {dbUser?.createdAt
                    ? `Joined ${formatTimestamp(dbUser.createdAt)}`
                    : "Active session"}
                </p>
              </div>
            </div>
          </section>

          {/* Week 2 & 3 boundary note */}
          <section
            aria-label="Workspace Status"
            className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0b1220] text-emerald-400">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  Protected Workspace Active
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  This route and the <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">/api/user</code> endpoint are protected on the server. Unauthenticated visitors are redirected to <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">/sign-in</code>.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0b1220] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16233b]"
                  >
                    Open Admin Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </section>
          {/* TaskFlow Dashboard */}
          <div className="mt-8">
            <TasksManager scope="mine" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
