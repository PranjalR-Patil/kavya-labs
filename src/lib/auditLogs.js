import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export const AUDIT_LOGS_COLLECTION = "audit_logs";

let auditIndexesEnsured = false;

async function ensureAuditIndexes(collection) {
  if (auditIndexesEnsured) return;
  try {
    await Promise.all([
      collection.createIndex({ createdAt: -1 }),
      collection.createIndex({ action: 1, createdAt: -1 }),
      collection.createIndex({ targetEmail: 1, createdAt: -1 }),
    ]);
    auditIndexesEnsured = true;
  } catch {
    // Non-fatal
  }
}

export const AUDIT_ACTIONS = [
  "user_created",
  "user_updated",
  "role_changed",
  "account_activated",
  "account_deactivated",
  "inquiry_status_updated",
  "settings_updated",
];

/**
 * Records an administrative audit log entry in MongoDB.
 */
export async function recordAuditLog({
  action,
  actorId,
  actorEmail,
  actorName,
  targetType = "user",
  targetId = null,
  targetEmail = null,
  details = {},
}) {
  if (!isMongoConfigured() || !action) {
    return null;
  }

  try {
    const db = await getDatabase();
    const collection = db.collection(AUDIT_LOGS_COLLECTION);
    await ensureAuditIndexes(collection);

    const doc = {
      action,
      actorId: actorId ? String(actorId) : null,
      actorEmail: actorEmail ? String(actorEmail).toLowerCase() : null,
      actorName: actorName ? String(actorName) : null,
      targetType,
      targetId: targetId ? String(targetId) : null,
      targetEmail: targetEmail ? String(targetEmail).toLowerCase() : null,
      details,
      createdAt: new Date(),
    };

    const result = await collection.insertOne(doc);
    return result.insertedId.toString();
  } catch (error) {
    console.error("[audit] Failed to record audit log:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });
    return null;
  }
}

/**
 * Lists audit log entries with filtering and pagination.
 */
export async function listAuditLogs({
  action = "all",
  search = "",
  page = 1,
  limit = 20,
} = {}) {
  if (!isMongoConfigured()) {
    return { logs: [], total: 0, page: 1, totalPages: 1 };
  }

  const db = await getDatabase();
  const collection = db.collection(AUDIT_LOGS_COLLECTION);
  await ensureAuditIndexes(collection);

  const query = {};
  if (action && action !== "all" && AUDIT_ACTIONS.includes(action)) {
    query.action = action;
  }

  if (search && search.trim().length > 0) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { actorEmail: regex },
      { actorName: regex },
      { targetEmail: regex },
      { action: regex },
    ];
  }

  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [total, docs] = await Promise.all([
    collection.countDocuments(query),
    collection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .toArray(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  return {
    logs: docs.map((doc) => ({
      id: doc._id.toString(),
      action: doc.action,
      actorId: doc.actorId || null,
      actorEmail: doc.actorEmail || null,
      actorName: doc.actorName || null,
      targetType: doc.targetType || "user",
      targetId: doc.targetId || null,
      targetEmail: doc.targetEmail || null,
      details: doc.details || {},
      createdAt: doc.createdAt?.toISOString?.() || null,
    })),
    total,
    page: safePage,
    totalPages,
  };
}
