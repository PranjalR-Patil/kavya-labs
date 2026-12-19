import { ObjectId } from "mongodb";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";
import { INQUIRY_STATUSES } from "@/lib/roles";

export const INQUIRIES_COLLECTION = "inquiries";

let indexesEnsured = false;

async function ensureIndexes(collection) {
  if (indexesEnsured) return;
  try {
    await Promise.all([
      collection.createIndex({ createdAt: -1 }),
      collection.createIndex({ email: 1, createdAt: -1 }),
      collection.createIndex({ status: 1, createdAt: -1 }),
    ]);
    indexesEnsured = true;
  } catch {
    // Non-fatal: allow inserts even if index creation fails due to restricted DB user roles
  }
}

function serializeInquiry(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    fullName: doc.fullName || "",
    email: doc.email || "",
    company: doc.company || "",
    inquiryType: doc.inquiryType || "general",
    message: doc.message || "",
    source: doc.source || "landing_page",
    status: INQUIRY_STATUSES.includes(doc.status) ? doc.status : "new",
    createdAt: doc.createdAt?.toISOString?.() || null,
    updatedAt: doc.updatedAt?.toISOString?.() || null,
  };
}

/**
 * Inserts a validated lead inquiry into MongoDB Atlas.
 */
export async function createInquiryRecord(data) {
  const db = await getDatabase();
  const collection = db.collection(INQUIRIES_COLLECTION);

  await ensureIndexes(collection);

  const now = new Date();
  const document = {
    fullName: data.fullName,
    email: data.email,
    company: data.company,
    inquiryType: data.inquiryType,
    message: data.message,
    source: "landing_page",
    status: "new",
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(document);

  return {
    id: result.insertedId.toString(),
    createdAt: now.toISOString(),
  };
}

/**
 * Lists lead inquiries with search, status/type filtering, and pagination.
 */
export async function listInquiries({
  search = "",
  status = "all",
  inquiryType = "all",
  page = 1,
  limit = 10,
} = {}) {
  if (!isMongoConfigured()) {
    return { inquiries: [], total: 0, page: 1, totalPages: 1 };
  }

  const db = await getDatabase();
  const collection = db.collection(INQUIRIES_COLLECTION);
  await ensureIndexes(collection);

  const query = {};

  if (search && search.trim().length > 0) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { fullName: regex },
      { email: regex },
      { company: regex },
    ];
  }

  if (status && status !== "all" && INQUIRY_STATUSES.includes(status)) {
    query.status = status;
  }

  if (inquiryType && inquiryType !== "all") {
    query.inquiryType = inquiryType;
  }

  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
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
    inquiries: docs.map(serializeInquiry),
    total,
    page: safePage,
    totalPages,
  };
}

/**
 * Updates an inquiry's workflow status ("new" | "in_review" | "resolved").
 */
export async function updateInquiryStatus(id, status) {
  if (!ObjectId.isValid(id)) {
    const err = new Error("Invalid inquiry identifier.");
    err.code = "INVALID_ID";
    throw err;
  }

  if (!INQUIRY_STATUSES.includes(status)) {
    const err = new Error("Invalid inquiry status.");
    err.code = "INVALID_STATUS";
    throw err;
  }

  const db = await getDatabase();
  const collection = db.collection(INQUIRIES_COLLECTION);
  const existing = await collection.findOne({ _id: new ObjectId(id) });

  if (!existing) {
    const err = new Error("Inquiry not found.");
    err.code = "NOT_FOUND";
    throw err;
  }

  const updated = await collection.findOneAndUpdate(
    { _id: existing._id },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" }
  );

  return {
    previousStatus: existing.status || "new",
    inquiry: serializeInquiry(updated),
  };
}
