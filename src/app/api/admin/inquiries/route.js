import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/adminAuth";
import { listInquiries } from "@/lib/inquiries";
import { recordActivityEvent } from "@/lib/events";

export const dynamic = "force-dynamic";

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
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "all";
    const inquiryType = searchParams.get("inquiryType") || "all";
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "10");

    const data = await listInquiries({
      search,
      status,
      inquiryType,
      page,
      limit,
    });

    await recordActivityEvent({
      eventType: "page_view",
      feature: "admin_inquiries",
      userId: authResult.user.id,
    });

    return NextResponse.json({ ok: true, ...data });
  } catch (error) {
    console.error("[api/admin/inquiries] GET failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to fetch inquiries." },
      { status: 500 }
    );
  }
}
