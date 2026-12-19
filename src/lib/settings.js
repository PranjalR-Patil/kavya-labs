import { getDatabase, isMongoConfigured } from "@/lib/mongodb";
import { USER_ROLES } from "@/lib/roles";

export const SETTINGS_COLLECTION = "settings";
const GLOBAL_SETTINGS_ID = "global";

export const DEFAULT_ADMIN_SETTINGS = {
  defaultNewUserRole: "viewer",
  allowNewGoogleSignUps: true,
  inquiryCaptureEnabled: true,
  updatedAt: null,
  updatedBy: null,
};

export async function getAdminSettings() {
  if (!isMongoConfigured()) {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }

  const db = await getDatabase();
  const doc = await db
    .collection(SETTINGS_COLLECTION)
    .findOne({ _id: GLOBAL_SETTINGS_ID });

  if (!doc) {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }

  return {
    defaultNewUserRole: USER_ROLES.includes(doc.defaultNewUserRole) && doc.defaultNewUserRole !== "admin"
      ? doc.defaultNewUserRole
      : "viewer",
    allowNewGoogleSignUps:
      typeof doc.allowNewGoogleSignUps === "boolean"
        ? doc.allowNewGoogleSignUps
        : true,
    inquiryCaptureEnabled:
      typeof doc.inquiryCaptureEnabled === "boolean"
        ? doc.inquiryCaptureEnabled
        : true,
    updatedAt: doc.updatedAt?.toISOString?.() || null,
    updatedBy: doc.updatedBy || null,
  };
}

export async function updateAdminSettings(updates, actorEmail) {
  const db = await getDatabase();
  const now = new Date();

  const nextDefaultRole =
    updates.defaultNewUserRole === "analyst" ? "analyst" : "viewer";

  const payload = {
    defaultNewUserRole: nextDefaultRole,
    allowNewGoogleSignUps: Boolean(updates.allowNewGoogleSignUps),
    inquiryCaptureEnabled: Boolean(updates.inquiryCaptureEnabled),
    updatedAt: now,
    updatedBy: actorEmail || null,
  };

  await db.collection(SETTINGS_COLLECTION).updateOne(
    { _id: GLOBAL_SETTINGS_ID },
    { $set: payload },
    { upsert: true }
  );

  return {
    ...payload,
    updatedAt: now.toISOString(),
  };
}
