import { MongoClient } from "mongodb";

const DB_NAME = process.env.MONGODB_DB_NAME || "kavya_labs";

const globalForMongo = globalThis;

/**
 * Returns true if a non-empty MONGODB_URI environment variable is configured.
 * Does not expose the URI itself.
 */
export function isMongoConfigured() {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

/**
 * Returns a reusable MongoClient promise across requests and dev HMR reloads.
 * Throws a clear error if MONGODB_URI is missing.
 */
export async function getMongoClient() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.trim().length === 0) {
    const error = new Error("MONGODB_URI is not configured.");
    error.code = "MONGODB_NOT_CONFIGURED";
    throw error;
  }

  if (!globalForMongo._kavyaMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });

    globalForMongo._kavyaMongoClientPromise = client.connect().catch((err) => {
      // Clear cached promise so subsequent requests can retry after a transient failure
      globalForMongo._kavyaMongoClientPromise = undefined;
      throw err;
    });
  }

  return globalForMongo._kavyaMongoClientPromise;
}

/**
 * Returns the configured Kavya Labs MongoDB database instance.
 */
export async function getDatabase() {
  const client = await getMongoClient();
  return client.db(DB_NAME);
}

export function getDatabaseName() {
  return DB_NAME;
}
