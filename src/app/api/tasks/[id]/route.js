import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedSessionUser } from "@/lib/adminAuth";
import { deleteTaskById, updateTaskById } from "@/lib/tasks";
import { recordActivityEvent } from "@/lib/events";

export const dynamic = "force-dynamic";

const updateTaskSchema = z
  .object({
    completed: z.boolean().optional(),
    title: z.string().trim().min(2).max(140).optional(),
    description: z.string().trim().max(500).optional(),
    priority: z.enum(["low", "medium", "high"]).optional(),
  })
  .refine(
    (d) =>
      d.completed !== undefined ||
      d.title !== undefined ||
      d.description !== undefined ||
      d.priority !== undefined,
    { message: "At least one field must be provided." }
  );

export async function PATCH(request, context) {
  const verified = await getVerifiedSessionUser();
  if (!verified.user) {
    return NextResponse.json(
      { ok: false, code: verified.code || "UNAUTHORIZED", message: verified.error },
      { status: verified.status }
    );
  }

  const params = await context.params;
  const taskId = params?.id;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Invalid task update payload." },
      { status: 400 }
    );
  }

  try {
    const task = await updateTaskById(taskId, parsed.data, {
      userId: verified.user.id,
      userEmail: verified.user.email,
      isAdmin: verified.user.role === "admin",
    });

    await recordActivityEvent({
      eventType: "task_updated",
      feature: "taskflow",
      userId: verified.user.id,
    });

    return NextResponse.json({ ok: true, task });
  } catch (error) {
    if (error?.code === "INVALID_ID") {
      return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
    }
    if (error?.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, message: error.message }, { status: 404 });
    }
    if (error?.code === "FORBIDDEN") {
      return NextResponse.json({ ok: false, message: error.message }, { status: 403 });
    }
    console.error("[api/tasks/[id]] PATCH failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to update task." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  const verified = await getVerifiedSessionUser();
  if (!verified.user) {
    return NextResponse.json(
      { ok: false, code: verified.code || "UNAUTHORIZED", message: verified.error },
      { status: verified.status }
    );
  }

  const params = await context.params;
  const taskId = params?.id;

  try {
    await deleteTaskById(taskId, {
      userId: verified.user.id,
      userEmail: verified.user.email,
      isAdmin: verified.user.role === "admin",
    });

    await recordActivityEvent({
      eventType: "task_deleted",
      feature: "taskflow",
      userId: verified.user.id,
    });

    return NextResponse.json({ ok: true, message: "Task deleted." });
  } catch (error) {
    if (error?.code === "INVALID_ID") {
      return NextResponse.json({ ok: false, message: error.message }, { status: 400 });
    }
    if (error?.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, message: error.message }, { status: 404 });
    }
    if (error?.code === "FORBIDDEN") {
      return NextResponse.json({ ok: false, message: error.message }, { status: 403 });
    }
    console.error("[api/tasks/[id]] DELETE failed:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return NextResponse.json(
      { ok: false, message: "Failed to delete task." },
      { status: 500 }
    );
  }
}
