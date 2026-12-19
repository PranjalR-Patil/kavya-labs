import { getDatabase } from "@/lib/mongodb";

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

/**
 * Inserts a validated lead inquiry into MongoDB Atlas.
 *
 * Document structure (`inquiries` collection):
 * {
 *   _id: ObjectId,
 *   fullName: string,
 *   email: string (lowercased),
 *   company: string,
 *   inquiryType: "workflow_automation" | "data_insights" | "ai_assistance" | "integrations" | "general",
 *   message: string,
 *   source: "landing_page",
 *   status: "new",
 *   createdAt: Date,
 *   updatedAt: Date
 * }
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
