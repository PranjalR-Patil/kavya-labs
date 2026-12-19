import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/adminAuth";
import { getAnalyticsSnapshot } from "@/lib/analytics";
import { recordActivityEvent } from "@/lib/events";

export const dynamic = "force-dynamic";

const ALLOWED_RANGES = ["7d", "30d", "90d"];

export async function GET(request) {
  const authResult = await requireApiRole(["admin", "analyst"]);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const requestedRange = searchParams.get("range") || "30d";
    const range = ALLOWED_RANGES.includes(requestedRange)
      ? requestedRange
      : "30d";

    const analytics = await getAnalyticsSnapshot(range);

    await recordActivityEvent({
      eventType: "page_view",
      feature: "admin_analytics",
      userId: authResult.user.id,
      metadata: { range },
    });

    return NextResponse.json({
      ok: true,
      ...analytics,
    });
  } catch (error) {
    console.error("[api/admin/analytics] Error:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to compute analytics." },
      { status: 500 }
    );
  }
}
