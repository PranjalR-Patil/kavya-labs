import { redirect } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { getVerifiedSessionUser } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Kavya Labs Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }) {
  const verified = await getVerifiedSessionUser();

  if (!verified.user) {
    if (verified.code === "ACCOUNT_DEACTIVATED") {
      redirect("/sign-in?error=AccountDeactivated");
    }
    redirect("/sign-in?callbackUrl=/admin");
  }

  return <AdminShell user={verified.user}>{children}</AdminShell>;
}
