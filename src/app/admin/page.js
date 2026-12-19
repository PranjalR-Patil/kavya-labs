import OverviewDashboard from "@/components/admin/OverviewDashboard";
import { getVerifiedSessionUser } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard Overview",
};

export default async function AdminDashboardPage() {
  const verified = await getVerifiedSessionUser();
  return <OverviewDashboard userRole={verified.user?.role || "viewer"} />;
}
