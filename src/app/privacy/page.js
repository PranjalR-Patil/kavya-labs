import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Placeholder Privacy Policy for Kavya Labs describing inquiry form data handling.",
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 bg-slate-50/60 py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>

          <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
              Placeholder Document
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#0b1220]">
              Privacy Policy
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Last updated: Week 1 build • {SITE_CONFIG.name}
            </p>

            <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  1. Overview
                </h2>
                <p className="mt-2">
                  This is a placeholder privacy policy prepared for the{" "}
                  {SITE_CONFIG.name} landing page (ANDP Simulator Level 01). It
                  should be reviewed and replaced with formal legal terms before
                  commercial launch.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  2. Information Collected
                </h2>
                <p className="mt-2">
                  When you submit the inquiry form, we collect the details you
                  voluntarily provide: full name, email address, company name,
                  area of interest, and message. We also apply basic
                  rate-limiting metadata to prevent abuse of public endpoints.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  3. How We Use Inquiry Data
                </h2>
                <p className="mt-2">
                  Submitted inquiries are stored in MongoDB Atlas solely to
                  respond to your request and evaluate product interest. No
                  payment or billing details are collected on this website.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  4. Future Authentication (Week 2)
                </h2>
                <p className="mt-2">
                  Optional Google OAuth sign-in is prepared using Auth.js v5.
                  When enabled, authentication tokens are handled securely on
                  the server via environment-configured OAuth credentials.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  5. Contact
                </h2>
                <p className="mt-2">
                  For privacy questions (placeholder contact):{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="font-medium text-emerald-700 underline underline-offset-2"
                  >
                    {SITE_CONFIG.email}
                  </a>
                </p>
              </section>
            </div>
          </article>
        </div>
      </main>
      <Footer />
    </div>
  );
}
