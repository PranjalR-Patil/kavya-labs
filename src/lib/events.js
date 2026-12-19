import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export const ACTIVITY_EVENTS_COLLECTION = "activity_events";

let eventIndexesEnsured = false;

async function ensureEventIndexes(collection) {
  if (eventIndexesEnsured) return;
  try {
    await Promise.all([
      collection.createIndex({ createdAt: -1 }),
      collection.createIndex({ feature: 1, createdAt: -1 }),
      collection.createIndex({ eventType: 1, createdAt: -1 }),
    ]);
    eventIndexesEnsured = true;
  } catch {
    // Non-fatal if DB permissions restrict index creation
  }
}

/**
 * Records a non-sensitive feature usage or authentication event.
 * Never logs secrets, tokens, passwords, or form message contents.
 */
export async function recordActivityEvent({
  eventType,
  feature,
  userId = null,
  metadata = {},
}) {
  if (!isMongoConfigured() || !eventType || !feature) {
    return null;
  }

  try {
    const db = await getDatabase();
    const collection = db.collection(ACTIVITY_EVENTS_COLLECTION);
    await ensureEventIndexes(collection);

    const safeMetadata = {};
    if (metadata && typeof metadata === "object") {
      if (typeof metadata.range === "string") safeMetadata.range = metadata.range;
      if (typeof metadata.format === "string") safeMetadata.format = metadata.format;
      if (typeof metadata.inquiryType === "string") {
        safeMetadata.inquiryType = metadata.inquiryType;
      }
    }

    const doc = {
      eventType: String(eventType).slice(0, 64),
      feature: String(feature).slice(0, 64),
      userId: userId ? String(userId).slice(0, 64) : null,
      metadata: safeMetadata,
      createdAt: new Date(),
    };

    await collection.insertOne(doc);
    return true;
  } catch {
    // Event tracking must never break primary user flows
    return null;
  }
}
