import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/adminAuth";
import {
  countActiveAdmins,
  getUserById,
  updateAdminUser,
} from "@/lib/users";
import { recordAuditLog } from "@/lib/auditLogs";
import { ACCOUNT_STATUSES, USER_ROLES } from "@/lib/roles";

export const dynamic = "force-dynamic";

const updateUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must be 100 characters or fewer.")
      .optional(),
    role: z.enum(USER_ROLES).optional(),
    status: z.enum(ACCOUNT_STATUSES).optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.role !== undefined ||
      data.status !== undefined,
    { message: "At least one field must be provided to update." }
  );

export async function PATCH(request, context) {
  const authResult = await requireApiRole(["admin"]);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, code: authResult.code, message: authResult.message },
      { status: authResult.status }
    );
  }

  const params = await context.params;
  const userId = params?.id;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        message: "Invalid update payload.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const existing = await getUserById(userId);
    if (!existing) {
      return NextResponse.json(
        { ok: false, message: "User not found." },
        { status: 404 }
      );
    }

    const isSelf = existing.email === authResult.user.email;

    if (isSelf && parsed.data.status === "deactivated") {
      return NextResponse.json(
        {
          ok: false,
          message: "You cannot deactivate your own active administrator account.",
        },
        { status: 400 }
      );
    }

    if (
      existing.role === "admin" &&
      ((parsed.data.role && parsed.data.role !== "admin") ||
        parsed.data.status === "deactivated")
    ) {
      const activeAdminCount = await countActiveAdmins();
      if (activeAdminCount <= 1) {
        return NextResponse.json(
          {
            ok: false,
            message:
              "At least one active administrator account must remain in the system.",
          },
          { status: 400 }
        );
      }
    }

    const updated = await updateAdminUser(userId, parsed.data);

    // Record granular audit events
    const auditPromises = [];

    if (parsed.data.role && parsed.data.role !== existing.role) {
      auditPromises.push(
        recordAuditLog({
          action: "role_changed",
          actorId: authResult.user.id,
          actorEmail: authResult.user.email,
          actorName: authResult.user.name,
          targetType: "user",
          targetId: updated.id,
          targetEmail: updated.email,
          details: { from: existing.role, to: updated.role },
        })
      );
    }

    if (parsed.data.status && parsed.data.status !== existing.status) {
      auditPromises.push(
        recordAuditLog({
          action:
            updated.status === "deactivated"
              ? "account_deactivated"
              : "account_activated",
          actorId: authResult.user.id,
          actorEmail: authResult.user.email,
          actorName: authResult.user.name,
          targetType: "user",
          targetId: updated.id,
          targetEmail: updated.email,
          details: { from: existing.status, to: updated.status },
        })
      );
    }

    if (parsed.data.name && parsed.data.name !== existing.name) {
      auditPromises.push(
        recordAuditLog({
          action: "user_updated",
          actorId: authResult.user.id,
          actorEmail: authResult.user.email,
          actorName: authResult.user.name,
          targetType: "user",
          targetId: updated.id,
          targetEmail: updated.email,
          details: { updatedFields: ["name"] },
        })
      );
    }

    await Promise.all(auditPromises);

    return NextResponse.json({
      ok: true,
      user: updated,
      message: `Updated ${updated.email} successfully.`,
    });
  } catch (error) {
    if (error?.code === "INVALID_ID") {
      return NextResponse.json(
        { ok: false, message: "Invalid user identifier." },
        { status: 400 }
      );
    }
    console.error("[api/admin/users/[id]] PATCH failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to update user." },
      { status: 500 }
    );
  }
}
