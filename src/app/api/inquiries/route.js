import { NextResponse } from "next/server";
import { createInquiryRecord } from "@/lib/inquiries";
import { isMongoConfigured } from "@/lib/mongodb";
import { checkRateLimit, getClientIdentifier } from "@/lib/rateLimit";
import { validateInquiryPayload } from "@/lib/validation";
import { getAdminSettings } from "@/lib/settings";
import { recordActivityEvent } from "@/lib/events";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB safety cap

export async function POST(request) {
  // 1. Check rate limit early
  const clientId = getClientIdentifier(request);
  const rate = checkRateLimit(`inquiry:${clientId}`);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: "Too many inquiry submissions from this connection. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  // 2. Verify content type and body size
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      {
        ok: false,
        message: "Unsupported content type. Please submit JSON data.",
      },
      { status: 415 }
    );
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Unable to read the request body.",
      },
      { status: 400 }
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        message: "Submission payload is too large. Please shorten your message.",
      },
      { status: 413 }
    );
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Malformed JSON payload. Please check your input and try again.",
      },
      { status: 400 }
    );
  }

  // 3. Validate and normalize fields
  const validation = validateInquiryPayload(parsedJson);
  if (!validation.success) {
    return NextResponse.json(
      {
        ok: false,
        message: validation.message,
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 }
    );
  }

  // 4. Honeypot check to deter automated spam bots
  if (validation.data.website && validation.data.website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: false,
        message: "Unable to process this submission.",
      },
      { status: 400 }
    );
  }

  // 5. Ensure database is configured before attempting write
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "DATABASE_NOT_CONFIGURED",
        message:
          "Inquiry storage is not configured yet in this environment. Please set MONGODB_URI to enable database persistence.",
      },
      { status: 503 }
    );
  }

  // 6. Check inquiry capture setting & persist to MongoDB Atlas
  try {
    const settings = await getAdminSettings();
    if (!settings.inquiryCaptureEnabled) {
      return NextResponse.json(
        {
          ok: false,
          code: "INQUIRIES_PAUSED",
          message:
            "The inquiry form is temporarily paused by an administrator. Please try again later.",
        },
        { status: 503 }
      );
    }

    const saved = await createInquiryRecord(validation.data);

    await recordActivityEvent({
      eventType: "inquiry_submitted",
      feature: "inquiry_form",
      metadata: { inquiryType: validation.data.inquiryType },
    });

    return NextResponse.json(
      {
        ok: true,
        id: saved.id,
        createdAt: saved.createdAt,
        message:
          "Thank you! Your inquiry has been received and saved. Rohan Mehta's team at Kavya Labs will get back to you soon.",
      },
      { status: 201 }
    );
  } catch (error) {
    // Log high-level diagnostic server-side only (never expose secrets or stack traces to clients)
    console.error("[api/inquiries] Failed to persist inquiry:", {
      name: error?.name || "Error",
      code: error?.code || "UNKNOWN",
    });

    if (error?.code === "MONGODB_NOT_CONFIGURED") {
      return NextResponse.json(
        {
          ok: false,
          code: "DATABASE_NOT_CONFIGURED",
          message:
            "Inquiry storage is not configured yet in this environment. Please set MONGODB_URI to enable database persistence.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        ok: false,
        code: "DATABASE_ERROR",
        message:
          "We could not save your inquiry right now due to a temporary server issue. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
