import { z } from "zod";

export const INQUIRY_TYPES = [
  { value: "workflow_automation", label: "AI Workflow Automation" },
  { value: "data_insights", label: "Business Intelligence & Data Insights" },
  { value: "ai_assistance", label: "AI-Powered Assistance & Knowledge Base" },
  { value: "integrations", label: "Custom Integrations & Architecture" },
  { value: "general", label: "General Inquiry" },
];

const INQUIRY_TYPE_VALUES = INQUIRY_TYPES.map((item) => item.value);

export const inquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Full name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid work or personal email address.")
    .max(150, "Email address must be 150 characters or fewer."),
  company: z
    .string()
    .trim()
    .min(2, "Please enter your company or organization name.")
    .max(120, "Company name must be 120 characters or fewer."),
  inquiryType: z
    .string()
    .trim()
    .refine((val) => INQUIRY_TYPE_VALUES.includes(val), {
      message: "Please select a valid inquiry type.",
    }),
  message: z
    .string()
    .trim()
    .min(10, "Please share a short message (at least 10 characters).")
    .max(2000, "Message must be 2,000 characters or fewer."),
  // Optional honeypot field — should remain empty for legitimate users
  website: z.string().max(200).optional().default(""),
});

/**
 * Validates and normalizes inquiry input.
 * Returns { success: true, data } or { success: false, fieldErrors, message }.
 */
export function validateInquiryPayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return {
      success: false,
      message: "Invalid request payload. Please submit a valid JSON object.",
      fieldErrors: {},
    };
  }

  const parsed = inquirySchema.safeParse(payload);

  if (!parsed.success) {
    const fieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      success: false,
      message: "Please review the highlighted fields and try again.",
      fieldErrors,
    };
  }

  return {
    success: true,
    data: {
      fullName: parsed.data.fullName.replace(/\s+/g, " "),
      email: parsed.data.email,
      company: parsed.data.company.replace(/\s+/g, " "),
      inquiryType: parsed.data.inquiryType,
      message: parsed.data.message,
      website: parsed.data.website,
    },
  };
}
