import { ObjectId } from "mongodb";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export const TASKS_COLLECTION = "tasks";

let taskIndexesEnsured = false;

async function ensureTaskIndexes(collection) {
  if (taskIndexesEnsured) return;
  try {
    await Promise.all([
      collection.createIndex({ userId: 1, createdAt: -1 }),
      collection.createIndex({ userEmail: 1, createdAt: -1 }),
      collection.createIndex({ completed: 1 }),
    ]);
    taskIndexesEnsured = true;
  } catch {
    // Non-fatal if DB permissions restrict index creation
  }
}

function serializeTask(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    title: doc.title || "",
    description: doc.description || "",
    priority: doc.priority || "medium",
    completed: Boolean(doc.completed),
    userId: doc.userId || null,
    userEmail: doc.userEmail || null,
    createdAt: doc.createdAt?.toISOString?.() || null,
    updatedAt: doc.updatedAt?.toISOString?.() || null,
  };
}

/**
 * Lists tasks for a user (or all tasks if includeAll is true for admins)
 * along with aggregate stats: total, completed, pending.
 */
export async function listTasks({ userId, userEmail, includeAll = false } = {}) {
  if (!isMongoConfigured()) {
    return {
      tasks: [],
      stats: { total: 0, completed: 0, pending: 0 },
    };
  }

  const db = await getDatabase();
  const collection = db.collection(TASKS_COLLECTION);
  await ensureTaskIndexes(collection);

  const query = includeAll
    ? {}
    : {
        $or: [
          ...(userId ? [{ userId }] : []),
          ...(userEmail ? [{ userEmail: userEmail.toLowerCase() }] : []),
        ],
      };

  const docs = await collection.find(query).sort({ createdAt: -1 }).toArray();
  const tasks = docs.map(serializeTask);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;

  return {
    tasks,
    stats: { total, completed, pending },
  };
}

/**
 * Creates a new task persisted in `kavya_labs.tasks`.
 */
export async function createTask({
  title,
  description = "",
  priority = "medium",
  userId,
  userEmail,
}) {
  const db = await getDatabase();
  const collection = db.collection(TASKS_COLLECTION);
  await ensureTaskIndexes(collection);

  const now = new Date();
  const doc = {
    title: title.trim(),
    description: description.trim(),
    priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
    completed: false,
    userId: userId ? String(userId) : null,
    userEmail: userEmail ? userEmail.trim().toLowerCase() : null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(doc);
  return serializeTask({ ...doc, _id: result.insertedId });
}

/**
 * Toggles completion or updates fields of a task in `kavya_labs.tasks`.
 */
export async function updateTaskById(
  id,
  { completed, title, description, priority },
  { userId, userEmail, isAdmin = false } = {}
) {
  if (!ObjectId.isValid(id)) {
    const err = new Error("Invalid task identifier.");
    err.code = "INVALID_ID";
    throw err;
  }

  const db = await getDatabase();
  const collection = db.collection(TASKS_COLLECTION);
  const existing = await collection.findOne({ _id: new ObjectId(id) });

  if (!existing) {
    const err = new Error("Task not found.");
    err.code = "NOT_FOUND";
    throw err;
  }

  const ownsTask =
    (userId && existing.userId === userId) ||
    (userEmail && existing.userEmail === userEmail.toLowerCase());

  if (!isAdmin && !ownsTask) {
    const err = new Error("You do not have permission to modify this task.");
    err.code = "FORBIDDEN";
    throw err;
  }

  const updates = { updatedAt: new Date() };
  if (typeof completed === "boolean") updates.completed = completed;
  if (typeof title === "string" && title.trim().length > 0) {
    updates.title = title.trim();
  }
  if (typeof description === "string") updates.description = description.trim();
  if (["low", "medium", "high"].includes(priority)) updates.priority = priority;

  const updated = await collection.findOneAndUpdate(
    { _id: existing._id },
    { $set: updates },
    { returnDocument: "after" }
  );

  return serializeTask(updated);
}

/**
 * Deletes a task from `kavya_labs.tasks`.
 */
export async function deleteTaskById(
  id,
  { userId, userEmail, isAdmin = false } = {}
) {
  if (!ObjectId.isValid(id)) {
    const err = new Error("Invalid task identifier.");
    err.code = "INVALID_ID";
    throw err;
  }

  const db = await getDatabase();
  const collection = db.collection(TASKS_COLLECTION);
  const existing = await collection.findOne({ _id: new ObjectId(id) });

  if (!existing) {
    const err = new Error("Task not found.");
    err.code = "NOT_FOUND";
    throw err;
  }

  const ownsTask =
    (userId && existing.userId === userId) ||
    (userEmail && existing.userEmail === userEmail.toLowerCase());

  if (!isAdmin && !ownsTask) {
    const err = new Error("You do not have permission to delete this task.");
    err.code = "FORBIDDEN";
    throw err;
  }

  await collection.deleteOne({ _id: existing._id });
  return true;
}
