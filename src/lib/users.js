import { getDatabase, isMongoConfigured } from "@/lib/mongodb";

export const USERS_COLLECTION = "users";

let userIndexesEnsured = false;

async function ensureUserIndexes(collection) {
  if (userIndexesEnsured) return;
  try {
    await Promise.all([
      collection.createIndex({ email: 1 }, { unique: true }),
      collection.createIndex({ googleId: 1 }, { unique: true, sparse: true }),
      collection.createIndex({ lastLoginAt: -1 }),
    ]);
    userIndexesEnsured = true;
  } catch {
    // Non-fatal: allow reads/writes even if index creation is restricted
  }
}

/**
 * Creates or updates a Google-authenticated user in `kavya_labs.users`.
 * Prevents duplicate user records across repeated sign-ins by matching on
 * `googleId` or normalized `email`.
 */
export async function upsertGoogleUser({ googleId, email, name, image }) {
  if (!isMongoConfigured() || !email) {
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);

  await ensureUserIndexes(collection);

  const now = new Date();
  const filter = googleId
    ? { $or: [{ googleId }, { email: normalizedEmail }] }
    : { email: normalizedEmail };

  const result = await collection.findOneAndUpdate(
    filter,
    {
      $set: {
        googleId: googleId || null,
        email: normalizedEmail,
        name: name?.trim() || normalizedEmail.split("@")[0],
        image: image || null,
        provider: "google",
        lastLoginAt: now,
        updatedAt: now,
      },
      $setOnInsert: {
        role: "member",
        createdAt: now,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
    }
  );

  if (!result) return null;

  return {
    id: result._id.toString(),
    googleId: result.googleId,
    email: result.email,
    name: result.name,
    image: result.image,
    role: result.role || "member",
    createdAt: result.createdAt?.toISOString?.() || null,
    lastLoginAt: result.lastLoginAt?.toISOString?.() || null,
  };
}

/**
 * Fetches a user profile by normalized email from `kavya_labs.users`.
 */
export async function getUserByEmail(email) {
  if (!isMongoConfigured() || !email) {
    return null;
  }

  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);
  const doc = await collection.findOne(
    { email: email.trim().toLowerCase() },
    {
      projection: {
        _id: 1,
        googleId: 1,
        email: 1,
        name: 1,
        image: 1,
        provider: 1,
        role: 1,
        createdAt: 1,
        lastLoginAt: 1,
      },
    }
  );

  if (!doc) return null;

  return {
    id: doc._id.toString(),
    googleId: doc.googleId || null,
    email: doc.email,
    name: doc.name,
    image: doc.image || null,
    provider: doc.provider || "google",
    role: doc.role || "member",
    createdAt: doc.createdAt?.toISOString?.() || null,
    lastLoginAt: doc.lastLoginAt?.toISOString?.() || null,
  };
}
