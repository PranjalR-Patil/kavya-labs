import { ObjectId } from "mongodb";
import { getDatabase, isMongoConfigured } from "@/lib/mongodb";
import {
  isBootstrapAdminEmail,
  normalizeRole,
  normalizeStatus,
} from "@/lib/roles";
import { getAdminSettings } from "@/lib/settings";

export const USERS_COLLECTION = "users";

let userIndexesEnsured = false;

async function ensureUserIndexes(collection) {
  if (userIndexesEnsured) return;
  try {
    await Promise.all([
      collection.createIndex({ email: 1 }, { unique: true }),
      collection.createIndex({ googleId: 1 }, { unique: true, sparse: true }),
      collection.createIndex({ lastLoginAt: -1 }),
      collection.createIndex({ role: 1, status: 1 }),
      collection.createIndex({ createdAt: -1 }),
    ]);
    userIndexesEnsured = true;
  } catch {
    // Non-fatal: allow reads/writes even if index creation is restricted
  }
}

function serializeUser(doc) {
  if (!doc) return null;
  const normalizedEmail = doc.email?.toLowerCase?.() || "";
  const effectiveRole = isBootstrapAdminEmail(normalizedEmail)
    ? "admin"
    : normalizeRole(doc.role);

  return {
    id: doc._id.toString(),
    googleId: doc.googleId || null,
    email: normalizedEmail,
    name: doc.name || normalizedEmail.split("@")[0] || "User",
    image: doc.image || null,
    provider: doc.provider || "google",
    role: effectiveRole,
    status: normalizeStatus(doc.status),
    createdBy: doc.createdBy || "google_oauth",
    createdAt: doc.createdAt?.toISOString?.() || null,
    updatedAt: doc.updatedAt?.toISOString?.() || null,
    lastLoginAt: doc.lastLoginAt?.toISOString?.() || null,
  };
}

/**
 * Creates or updates a Google-authenticated user in `kavya_labs.users`.
 * Prevents duplicate user records across repeated sign-ins by matching on
 * `googleId` or normalized `email`.
 * Blocks deactivated accounts from signing in.
 */
export async function upsertGoogleUser({ googleId, email, name, image }) {
  if (!isMongoConfigured() || !email) {
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);

  await ensureUserIndexes(collection);

  const filter = googleId
    ? { $or: [{ googleId }, { email: normalizedEmail }] }
    : { email: normalizedEmail };

  const existing = await collection.findOne(filter);

  if (existing && existing.status === "deactivated") {
    return { blocked: true, reason: "AccountDeactivated" };
  }

  const isBootstrapAdmin = isBootstrapAdminEmail(normalizedEmail);
  const now = new Date();

  if (existing) {
    const nextRole = isBootstrapAdmin ? "admin" : normalizeRole(existing.role);
    const updated = await collection.findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          googleId: googleId || existing.googleId || null,
          email: normalizedEmail,
          name: name?.trim() || existing.name || normalizedEmail.split("@")[0],
          image: image || existing.image || null,
          provider: "google",
          role: nextRole,
          status: normalizeStatus(existing.status),
          lastLoginAt: now,
          updatedAt: now,
        },
      },
      { returnDocument: "after" }
    );
    return serializeUser(updated);
  }

  // New user registration
  const settings = await getAdminSettings();
  if (!settings.allowNewGoogleSignUps && !isBootstrapAdmin) {
    return { blocked: true, reason: "SignUpsDisabled" };
  }

  const initialRole = isBootstrapAdmin
    ? "admin"
    : settings.defaultNewUserRole === "analyst"
    ? "analyst"
    : "viewer";

  const newDoc = {
    googleId: googleId || null,
    email: normalizedEmail,
    name: name?.trim() || normalizedEmail.split("@")[0],
    image: image || null,
    provider: "google",
    role: initialRole,
    status: "active",
    createdBy: "google_oauth",
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
  };

  const insertRes = await collection.insertOne(newDoc);
  return serializeUser({ ...newDoc, _id: insertRes.insertedId });
}

/**
 * Fetches a user profile by normalized email from `kavya_labs.users`.
 */
export async function getUserByEmail(email) {
  if (!isMongoConfigured() || !email) {
    return null;
  }

  const db = await getDatabase();
  const doc = await db
    .collection(USERS_COLLECTION)
    .findOne({ email: email.trim().toLowerCase() });

  return serializeUser(doc);
}

/**
 * Fetches a user profile by ObjectId string.
 */
export async function getUserById(id) {
  if (!isMongoConfigured() || !id || !ObjectId.isValid(id)) {
    return null;
  }

  const db = await getDatabase();
  const doc = await db
    .collection(USERS_COLLECTION)
    .findOne({ _id: new ObjectId(id) });

  return serializeUser(doc);
}

/**
 * Lists users with search, role/status filtering, sorting, and pagination.
 */
export async function listUsers({
  search = "",
  role = "all",
  status = "all",
  sort = "created_desc",
  page = 1,
  limit = 10,
} = {}) {
  if (!isMongoConfigured()) {
    return { users: [], total: 0, page: 1, totalPages: 1 };
  }

  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);
  await ensureUserIndexes(collection);

  const query = {};

  if (search && search.trim().length > 0) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [{ name: regex }, { email: regex }];
  }

  if (role && role !== "all") {
    if (role === "viewer") {
      // Include legacy "member" documents as viewers
      query.role = { $in: ["viewer", "member"] };
    } else {
      query.role = role;
    }
  }

  if (status && status !== "all") {
    if (status === "active") {
      query.$and = [
        ...(query.$and || []),
        { $or: [{ status: "active" }, { status: { $exists: false } }] },
      ];
    } else {
      query.status = status;
    }
  }

  let sortOption = { createdAt: -1 };
  if (sort === "created_asc") sortOption = { createdAt: 1 };
  else if (sort === "last_login_desc") sortOption = { lastLoginAt: -1, createdAt: -1 };
  else if (sort === "name_asc") sortOption = { name: 1 };

  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const safePage = Math.max(1, Number(page) || 1);
  const skip = (safePage - 1) * safeLimit;

  const [total, docs] = await Promise.all([
    collection.countDocuments(query),
    collection
      .find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(safeLimit)
      .toArray(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  return {
    users: docs.map(serializeUser),
    total,
    page: safePage,
    totalPages,
  };
}

/**
 * Counts active administrators to prevent locking out the last admin.
 */
export async function countActiveAdmins() {
  if (!isMongoConfigured()) return 0;
  const db = await getDatabase();
  return db.collection(USERS_COLLECTION).countDocuments({
    role: "admin",
    $or: [{ status: "active" }, { status: { $exists: false } }],
  });
}

/**
 * Creates a user record from the admin panel (no passwords stored; Google OAuth is used for login).
 */
export async function createAdminUser({ name, email, role, status = "active" }) {
  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);
  await ensureUserIndexes(collection);

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await collection.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error("A user with this email address already exists.");
    err.code = "DUPLICATE_EMAIL";
    throw err;
  }

  const now = new Date();
  const doc = {
    googleId: null,
    email: normalizedEmail,
    name: name.trim().replace(/\s+/g, " "),
    image: null,
    provider: "google",
    role: normalizeRole(role),
    status: normalizeStatus(status),
    createdBy: "admin",
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };

  const result = await collection.insertOne(doc);
  return serializeUser({ ...doc, _id: result.insertedId });
}

/**
 * Updates an existing user's name, role, or account status.
 */
export async function updateAdminUser(id, { name, role, status }) {
  if (!ObjectId.isValid(id)) {
    const err = new Error("Invalid user identifier.");
    err.code = "INVALID_ID";
    throw err;
  }

  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);
  const existing = await collection.findOne({ _id: new ObjectId(id) });

  if (!existing) {
    const err = new Error("User not found.");
    err.code = "NOT_FOUND";
    throw err;
  }

  const updates = {
    updatedAt: new Date(),
  };

  if (typeof name === "string" && name.trim().length > 0) {
    updates.name = name.trim().replace(/\s+/g, " ");
  }
  if (typeof role === "string") {
    updates.role = normalizeRole(role);
  }
  if (typeof status === "string") {
    updates.status = normalizeStatus(status);
  }

  const updated = await collection.findOneAndUpdate(
    { _id: existing._id },
    { $set: updates },
    { returnDocument: "after" }
  );

  return serializeUser(updated);
}

/**
 * Registers a new user with an email and bcrypt-hashed password in `kavya_labs.users`.
 * Never stores plaintext passwords and never returns `passwordHash`.
 */
export async function registerCredentialUser({ name, email, passwordHash }) {
  const db = await getDatabase();
  const collection = db.collection(USERS_COLLECTION);
  await ensureUserIndexes(collection);

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await collection.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error("An account with this email address already exists.");
    err.code = "DUPLICATE_EMAIL";
    throw err;
  }

  const isBootstrapAdmin = isBootstrapAdminEmail(normalizedEmail);
  const settings = await getAdminSettings();
  const initialRole = isBootstrapAdmin
    ? "admin"
    : settings.defaultNewUserRole === "analyst"
    ? "analyst"
    : "viewer";

  const now = new Date();
  const doc = {
    googleId: null,
    email: normalizedEmail,
    name: name.trim().replace(/\s+/g, " "),
    image: null,
    provider: "credentials",
    passwordHash,
    role: initialRole,
    status: "active",
    createdBy: "signup",
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };

  const result = await collection.insertOne(doc);
  return serializeUser({ ...doc, _id: result.insertedId });
}

/**
 * Internal-only lookup for server-side credential verification.
 * Never expose the returned `passwordHash` to clients.
 */
export async function findUserWithPasswordByEmail(email) {
  if (!isMongoConfigured() || !email) {
    return null;
  }

  const db = await getDatabase();
  const doc = await db
    .collection(USERS_COLLECTION)
    .findOne({ email: email.trim().toLowerCase() });

  if (!doc) return null;

  return {
    ...serializeUser(doc),
    passwordHash: doc.passwordHash || null,
  };
}

/**
 * Updates `lastLoginAt` after a successful credential sign-in.
 */
export async function recordCredentialLogin(id) {
  if (!isMongoConfigured() || !id || !ObjectId.isValid(id)) {
    return null;
  }
  const db = await getDatabase();
  const now = new Date();
  await db.collection(USERS_COLLECTION).updateOne(
    { _id: new ObjectId(id) },
    { $set: { lastLoginAt: now, updatedAt: now } }
  );
  return now.toISOString();
}
