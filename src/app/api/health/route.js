import { NextResponse } from "next/server";
import { getDatabase, getDatabaseName, isMongoConfigured } from "@/lib/mongodb";
import { isGoogleAuthConfigured } from "@/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const mongoConfigured = isMongoConfigured();
  let databaseStatus = "not_configured";

  if (mongoConfigured) {
    try {
      const db = await getDatabase();
      await db.command({ ping: 1 });
      databaseStatus = "connected";
    } catch {
      databaseStatus = "unreachable";
    }
  }

  const healthy = databaseStatus === "connected";

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "kavya-labs-web",
      timestamp: new Date().toISOString(),
      checks: {
        mongodb: {
          configured: mongoConfigured,
          status: databaseStatus,
          database: mongoConfigured ? getDatabaseName() : null,
        },
        googleAuth: {
          configured: isGoogleAuthConfigured(),
        },
      },
    },
    { status: healthy ? 200 : 503 }
  );
}
