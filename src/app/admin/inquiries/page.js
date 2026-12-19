import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import InquiriesManager from "@/components/admin/InquiriesManager";
import { getVerifiedSessionUser } from "@/lib/adminAuth";
import { canAccessAnalytics } from "@/lib/roles";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inquiries",
};

export default async function AdminInquiriesPage() {
  const verified = await getVerifiedSessionUser();
  const role = verified.user?.role || "viewer";

  if (!canAccessAnalytics(role)) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <h1 className="font-display text-lg font-bold">
              Analyst or Admin Access Required
            </h1>
            <p className="mt-1 text-sm text-amber-900">
              Viewing lead inquiries is restricted to Analysts and
              Administrators. Your current role is <strong>{role}</strong>.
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

  return <InquiriesManager userRole={role} />;
}
