import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/adminAuth";
import { getAdminSettings, updateAdminSettings } from "@/lib/settings";
import { recordAuditLog } from "@/lib/auditLogs";

export const dynamic = "force-dynamic";

const settingsSchema = z.object({
  defaultNewUserRole: z.enum(["viewer", "analyst"]),
  allowNewGoogleSignUps: z.boolean(),
  inquiryCaptureEnabled: z.boolean(),
});

export async function GET() {
  const authResult = await requireApiRole(["admin"]);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  try {
    const settings = await getAdminSettings();
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("[api/admin/settings] GET failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to load administrative settings." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const authResult = await requireApiRole(["admin"]);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid settings configuration." },
      { status: 400 }
    );
  }

  try {
    const updated = await updateAdminSettings(
      parsed.data,
      authResult.user.email
    );

    await recordAuditLog({
      action: "settings_updated",
      actorId: authResult.user.id,
      actorEmail: authResult.user.email,
      actorName: authResult.user.name,
      targetType: "settings",
      targetId: "global",
      details: parsed.data,
    });

    return NextResponse.json({
      ok: true,
      settings: updated,
      message: "Administrative settings updated successfully.",
    });
  } catch (error) {
    console.error("[api/admin/settings] PATCH failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to save administrative settings." },
      { status: 500 }
    );
  }
}
