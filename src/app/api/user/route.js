import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isMongoConfigured } from "@/lib/mongodb";
import { getUserByEmail } from "@/lib/users";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      {
        ok: false,
        message: "Authentication required.",
      },
      { status: 401 }
    );
  }

  let dbUser = null;
  if (isMongoConfigured() && session.user.email) {
    try {
      dbUser = await getUserByEmail(session.user.email);
    } catch {
      dbUser = null;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      user: {
        id: dbUser?.id || session.user.id || null,
        name: dbUser?.name || session.user.name || null,
        email: dbUser?.email || session.user.email || null,
        image: dbUser?.image || session.user.image || null,
        role: dbUser?.role || session.user.role || "member",
        createdAt: dbUser?.createdAt || null,
        lastLoginAt: dbUser?.lastLoginAt || null,
      },
    },
    { status: 200 }
  );
}
