import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/adminAuth";
import { listAuditLogs } from "@/lib/auditLogs";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const authResult = await requireApiRole(["admin"]);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action") || "all";
    const search = searchParams.get("search") || "";
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "20");

    const data = await listAuditLogs({ action, search, page, limit });
    return NextResponse.json({ ok: true, ...data });
  } catch (error) {
    console.error("[api/admin/audit-logs] Error:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to load audit logs." },
      { status: 500 }
    );
  }
}
