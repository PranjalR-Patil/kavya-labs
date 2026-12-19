import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiRole } from "@/lib/adminAuth";
import { createAdminUser, listUsers } from "@/lib/users";
import { recordAuditLog } from "@/lib/auditLogs";
import { recordActivityEvent } from "@/lib/events";
import { ACCOUNT_STATUSES, USER_ROLES } from "@/lib/roles";

export const dynamic = "force-dynamic";

const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(150, "Email must be 150 characters or fewer."),
  role: z.enum(USER_ROLES, {
    error: "Role must be admin, analyst, or viewer.",
  }),
  status: z.enum(ACCOUNT_STATUSES).optional().default("active"),
});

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
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "all";
    const status = searchParams.get("status") || "all";
    const sort = searchParams.get("sort") || "created_desc";
    const page = Number(searchParams.get("page") || "1");
    const limit = Number(searchParams.get("limit") || "10");

    const data = await listUsers({ search, role, status, sort, page, limit });

    await recordActivityEvent({
      eventType: "page_view",
      feature: "admin_users",
      userId: authResult.user.id,
    });

    return NextResponse.json({ ok: true, ...data });
  } catch (error) {
    console.error("[api/admin/users] GET failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to fetch users." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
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

  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        message: "Please review the highlighted fields.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const created = await createAdminUser(parsed.data);

    await recordAuditLog({
      action: "user_created",
      actorId: authResult.user.id,
      actorEmail: authResult.user.email,
      actorName: authResult.user.name,
      targetType: "user",
      targetId: created.id,
      targetEmail: created.email,
      details: {
        role: created.role,
        status: created.status,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        user: created,
        message: `User ${created.email} created successfully.`,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error?.code === "DUPLICATE_EMAIL") {
      return NextResponse.json(
        {
          ok: false,
          message: "A user with this email address already exists.",
          fieldErrors: { email: "This email address is already registered." },
        },
        { status: 409 }
      );
    }

    console.error("[api/admin/users] POST failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to create user." },
      { status: 500 }
    );
  }
}
