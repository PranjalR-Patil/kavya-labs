import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/adminAuth";
import { updateInquiryStatus } from "@/lib/inquiries";
import { recordAuditLog } from "@/lib/auditLogs";
import { INQUIRY_STATUSES } from "@/lib/roles";

export const dynamic = "force-dynamic";

const statusSchema = z.object({
  status: z.enum(INQUIRY_STATUSES, {
    error: "Status must be new, in_review, or resolved.",
  }),
});

export async function PATCH(request, context) {
  const authResult = await requireApiRole(["admin"]);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  const params = await context.params;
  const inquiryId = params?.id;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid inquiry status." },
      { status: 400 }
    );
  }

  try {
    const { previousStatus, inquiry } = await updateInquiryStatus(
      inquiryId,
      parsed.data.status
    );

    if (previousStatus !== inquiry.status) {
      await recordAuditLog({
        action: "inquiry_status_updated",
        actorId: authResult.user.id,
        actorEmail: authResult.user.email,
        actorName: authResult.user.name,
        targetType: "inquiry",
        targetId: inquiry.id,
        targetEmail: inquiry.email,
        details: { from: previousStatus, to: inquiry.status },
      });
    }

    return NextResponse.json({
      ok: true,
      inquiry,
      message: `Inquiry from ${inquiry.fullName} marked as ${inquiry.status.replace("_", " ")}.`,
    });
  } catch (error) {
    if (error?.code === "INVALID_ID") {
      return NextResponse.json(
        { ok: false, message: "Invalid inquiry identifier." },
        { status: 400 }
      );
    }
    if (error?.code === "NOT_FOUND") {
      return NextResponse.json(
        { ok: false, message: "Inquiry not found." },
        { status: 404 }
      );
    }
    console.error("[api/admin/inquiries/[id]] PATCH failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to update inquiry status." },
      { status: 500 }
    );
  }
}
