import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { isMongoConfigured } from "@/lib/mongodb";
import { registerCredentialUser } from "@/lib/users";
import { checkRateLimit, getClientIdentifier } from "@/lib/rateLimit";
import { recordActivityEvent } from "@/lib/events";

const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(150, "Email must be 150 characters or fewer."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});

export async function POST(request) {
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`signup:${clientId}`, {
    windowMs: 10 * 60 * 1000,
    maxRequests: 10,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many sign-up attempts. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        message: "Please review the highlighted fields and try again.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "DATABASE_NOT_CONFIGURED",
        message:
          "Database storage is not configured in this environment. Please set MONGODB_URI.",
      },
      { status: 503 }
    );
  }

  try {
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const createdUser = await registerCredentialUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    });

    await recordActivityEvent({
      eventType: "user_registered",
      feature: "auth",
      userId: createdUser.id,
    });

    return NextResponse.json(
      {
        ok: true,
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role,
        },
        message: "Account created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    if (error?.code === "DUPLICATE_EMAIL") {
      return NextResponse.json(
        {
          ok: false,
          message: "An account with this email address already exists.",
          fieldErrors: {
            email: "An account with this email already exists. Try logging in instead.",
          },
        },
        { status: 409 }
      );
    }

    console.error("[api/auth/signup] Error:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });

    return NextResponse.json(
      { ok: false, message: "Could not create account right now. Please try again." },
      { status: 500 }
    );
  }
}
