import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedSessionUser } from "@/lib/adminAuth";
import { createTask, listTasks } from "@/lib/tasks";
import { recordActivityEvent } from "@/lib/events";

export const dynamic = "force-dynamic";

const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Task title must be at least 2 characters.")
    .max(140, "Task title must be 140 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(500, "Description must be 500 characters or fewer.")
    .optional()
    .default(""),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
});

export async function GET(request) {
  const verified = await getVerifiedSessionUser();
  if (!verified.user) {
    return NextResponse.json(
      { ok: false, code: verified.code || "UNAUTHORIZED", message: verified.error },
      { status: verified.status }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const scope = searchParams.get("scope");
    const includeAll = scope === "all" && verified.user.role === "admin";

    const data = await listTasks({
      userId: verified.user.id,
      userEmail: verified.user.email,
      includeAll,
    });

    return NextResponse.json({ ok: true, ...data });
  } catch (error) {
    console.error("[api/tasks] GET failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to load tasks." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const verified = await getVerifiedSessionUser();
  if (!verified.user) {
    return NextResponse.json(
      { ok: false, code: verified.code || "UNAUTHORIZED", message: verified.error },
      { status: verified.status }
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

  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        message: "Please check the task details and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const task = await createTask({
      ...parsed.data,
      userId: verified.user.id,
      userEmail: verified.user.email,
    });

    await recordActivityEvent({
      eventType: "task_created",
      feature: "taskflow",
      userId: verified.user.id,
    });

    return NextResponse.json(
      { ok: true, task, message: "Task created successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("[api/tasks] POST failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to create task." },
      { status: 500 }
    );
  }
}
