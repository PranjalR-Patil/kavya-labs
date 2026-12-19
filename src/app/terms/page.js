import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SITE_CONFIG } from "@/lib/siteConfig";

export const metadata = {
  title: "Terms of Service",
  description:
    "Placeholder Terms of Service for the Kavya Labs landing page.",
};

export default function TermsPage() {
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
              Terms of Service
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Last updated: Week 1 build • {SITE_CONFIG.name}
            </p>

            <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  1. Purpose of This Site
                </h2>
                <p className="mt-2">
                  This website presents product information and an inquiry form
                  for {SITE_CONFIG.name}, developed as part of the ANDP
                  Simulator Level 01 project. These terms are placeholders for
                  evaluation purposes.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  2. Illustrative Pricing &amp; Content
                </h2>
                <p className="mt-2">
                  Pricing tiers, dashboard previews, and sample scenario cards
                  shown on the landing page are illustrative only. They do not
                  constitute a binding commercial offer, customer endorsement, or
                  active subscription agreement.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  3. Acceptable Use
                </h2>
                <p className="mt-2">
                  You agree not to submit automated spam, malicious payloads, or
                  misleading information through the public inquiry form.
                </p>
              </section>

              <section>
                <h2 className="font-display text-lg font-semibold text-[#0b1220]">
                  4. Contact
                </h2>
                <p className="mt-2">
                  Questions regarding these placeholder terms can be directed to{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="font-medium text-emerald-700 underline underline-offset-2"
                  >
                    {SITE_CONFIG.email}
                  </a>
                  .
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
