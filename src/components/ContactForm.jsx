"use client";

import { useState } from "react";
import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  MapPin,
  Clock,
} from "lucide-react";
import { INQUIRY_TYPES, validateInquiryPayload } from "@/lib/validation";
import { SITE_CONFIG } from "@/lib/siteConfig";

const INITIAL_VALUES = {
  fullName: "",
  email: "",
  company: "",
  inquiryType: INQUIRY_TYPES[0].value,
  message: "",
  website: "", // Honeypot field
};

export default function ContactForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [submissionId, setSubmissionId] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (status === "error" || status === "success") {
      setStatus("idle");
      setFeedbackMessage("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "submitting") return;

    const validation = validateInquiryPayload(values);
    if (!validation.success) {
      setFieldErrors(validation.fieldErrors);
      setStatus("error");
      setFeedbackMessage(validation.message);
      return;
    }

    setFieldErrors({});
    setFeedbackMessage("");
    setSubmissionId("");
    setStatus("submitting");

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.ok) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setStatus("error");
        setFeedbackMessage(
          payload?.message ||
            "We could not submit your inquiry right now. Please check your details and try again."
        );
        return;
      }

      setStatus("success");
      setSubmissionId(payload.id || "");
      setFeedbackMessage(
        payload.message ||
          "Thank you! Your inquiry has been saved and our team will respond shortly."
      );
      setValues(INITIAL_VALUES);
    } catch {
      setStatus("error");
      setFeedbackMessage(
        "A network error prevented your inquiry from being sent. Please check your connection and try again."
      );
    }
  }

  return (
    <section id="contact" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left info column */}
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
              Start a Conversation
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#0b1220] sm:text-4xl">
              Tell us what you want to simplify
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Share a repetitive workflow, data challenge, or integration idea.
              Your inquiry is validated and saved securely to our database so our
              team can follow up.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b1220] text-emerald-400">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0b1220]">Location</p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {SITE_CONFIG.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b1220] text-emerald-400">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0b1220]">
                    Email (placeholder)
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {SITE_CONFIG.email}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b1220] text-emerald-400">
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0b1220]">
                    Working Hours
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Monday – Friday, 9:30 AM – 6:30 PM IST
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right form column */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(11,18,32,0.06)] sm:p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Honeypot field hidden from human visitors */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={values.website}
                    onChange={handleChange}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-sm font-semibold text-[#0b1220]"
                    >
                      Full name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={values.fullName}
                      onChange={handleChange}
                      placeholder="Aarav Sharma"
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      aria-describedby={
                        fieldErrors.fullName ? "fullName-error" : undefined
                      }
                      className={`mt-1.5 block w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0b1220] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.fullName
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-200"
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p
                        id="fullName-error"
                        className="mt-1.5 text-xs font-medium text-rose-700"
                        role="alert"
                      >
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-semibold text-[#0b1220]"
                    >
                      Email address <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={150}
                      value={values.email}
                      onChange={handleChange}
                      placeholder="aarav@company.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "email-error" : undefined
                      }
                      className={`mt-1.5 block w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0b1220] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.email
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-200"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="email-error"
                        className="mt-1.5 text-xs font-medium text-rose-700"
                        role="alert"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {/* Company */}
                  <div>
                    <label
                      htmlFor="company"
                      className="block text-sm font-semibold text-[#0b1220]"
                    >
                      Company name <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      required
                      maxLength={120}
                      value={values.company}
                      onChange={handleChange}
                      placeholder="Acme Operations Pvt. Ltd."
                      aria-invalid={Boolean(fieldErrors.company)}
                      aria-describedby={
                        fieldErrors.company ? "company-error" : undefined
                      }
                      className={`mt-1.5 block w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0b1220] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.company
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-200"
                      }`}
                    />
                    {fieldErrors.company && (
                      <p
                        id="company-error"
                        className="mt-1.5 text-xs font-medium text-rose-700"
                        role="alert"
                      >
                        {fieldErrors.company}
                      </p>
                    )}
                  </div>

                  {/* Inquiry Type */}
                  <div>
                    <label
                      htmlFor="inquiryType"
                      className="block text-sm font-semibold text-[#0b1220]"
                    >
                      Area of interest <span className="text-rose-600">*</span>
                    </label>
                    <select
                      id="inquiryType"
                      name="inquiryType"
                      required
                      value={values.inquiryType}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.inquiryType)}
                      aria-describedby={
                        fieldErrors.inquiryType ? "inquiryType-error" : undefined
                      }
                      className={`mt-1.5 block w-full rounded-xl border px-3.5 py-2.5 text-sm text-[#0b1220] transition-colors focus:outline-none focus:ring-2 ${
                        fieldErrors.inquiryType
                          ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-200"
                      }`}
                    >
                      {INQUIRY_TYPES.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.inquiryType && (
                      <p
                        id="inquiryType-error"
                        className="mt-1.5 text-xs font-medium text-rose-700"
                        role="alert"
                      >
                        {fieldErrors.inquiryType}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="message"
                      className="block text-sm font-semibold text-[#0b1220]"
                    >
                      Message <span className="text-rose-600">*</span>
                    </label>
                    <span className="text-xs text-slate-400">
                      {values.message.length}/2000
                    </span>
                  </div>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    required
                    maxLength={2000}
                    value={values.message}
                    onChange={handleChange}
                    placeholder="Briefly describe the workflow or problem you'd like to explore with Kavya Labs."
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message ? "message-error" : undefined
                    }
                    className={`mt-1.5 block w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm text-[#0b1220] placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
                      fieldErrors.message
                        ? "border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-200"
                        : "border-slate-300 bg-white focus:border-emerald-600 focus:ring-emerald-200"
                    }`}
                  />
                  {fieldErrors.message && (
                    <p
                      id="message-error"
                      className="mt-1.5 text-xs font-medium text-rose-700"
                      role="alert"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {/* Status announcements */}
                {status === "success" && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold">Inquiry saved successfully</p>
                      <p className="mt-0.5 text-emerald-800">{feedbackMessage}</p>
                      {submissionId && (
                        <p className="mt-1.5 text-xs text-emerald-700">
                          Reference ID:{" "}
                          <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono">
                            {submissionId}
                          </code>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {status === "error" && feedbackMessage && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
                  >
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold">Could not send inquiry</p>
                      <p className="mt-0.5 text-rose-800">{feedbackMessage}</p>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0b1220] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#16233b] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Sending inquiry...
                    </>
                  ) : (
                    <>
                      Send Inquiry
                      <Send className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-slate-500">
                  By submitting this form, you agree to our{" "}
                  <a
                    href="/privacy"
                    className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                  >
                    Privacy Policy
                  </a>{" "}
                  and{" "}
                  <a
                    href="/terms"
                    className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
                  >
                    Terms of Service
                  </a>
                  .
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
