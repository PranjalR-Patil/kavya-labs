import { NextResponse } from "next/server";
import { getVerifiedSessionUser } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getVerifiedSessionUser();

  if (!result.user) {
    return NextResponse.json(
      {
        ok: false,
        code: result.code || "UNAUTHORIZED",
        message: result.error,
      },
      { status: result.status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      user: result.user,
    },
    { status: 200 }
  );
}
