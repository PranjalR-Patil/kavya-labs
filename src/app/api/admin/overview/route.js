import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/adminAuth";
import { getAnalyticsSnapshot } from "@/lib/analytics";
import { listAuditLogs } from "@/lib/auditLogs";
import { recordActivityEvent } from "@/lib/events";
import { USER_ROLES } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function GET() {
  const authResult = await requireApiRole(USER_ROLES);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  try {
    const [analytics, recentAudit] = await Promise.all([
      getAnalyticsSnapshot("30d"),
      authResult.user.role === "admin"
        ? listAuditLogs({ page: 1, limit: 5 })
        : Promise.resolve({ logs: [] }),
    ]);

    await recordActivityEvent({
      eventType: "page_view",
      feature: "admin_dashboard",
      userId: authResult.user.id,
    });

    return NextResponse.json({
      ok: true,
      summary: analytics.summary,
      growthSeries: analytics.growthSeries.slice(-14),
      roleDistribution: analytics.roleDistribution,
      systemHealth: analytics.systemHealth,
      recentAuditLogs: recentAudit.logs,
    });
  } catch (error) {
    console.error("[api/admin/overview] Error:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to load dashboard overview." },
      { status: 500 }
    );
  }
}
