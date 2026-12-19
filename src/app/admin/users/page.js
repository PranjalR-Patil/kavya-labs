import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import UsersManager from "@/components/admin/UsersManager";
import { getVerifiedSessionUser } from "@/lib/adminAuth";
import { canManageUsers } from "@/lib/roles";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Users",
};

export default async function AdminUsersPage() {
  const verified = await getVerifiedSessionUser();
  const role = verified.user?.role || "viewer";

  if (!canManageUsers(role)) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <h1 className="font-display text-lg font-bold">
              Administrator Access Required
            </h1>
            <p className="mt-1 text-sm text-amber-900">
              Your current role (<strong>{role}</strong>) does not permit user
              management or role assignment.
            </p>
            <Link
              href="/admin"
              className="mt-4 inline-flex rounded-lg bg-[#0b1220] px-4 py-2 text-xs font-semibold text-white"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <UsersManager currentAdminEmail={verified.user.email} />;
}
