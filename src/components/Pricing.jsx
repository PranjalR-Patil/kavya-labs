import Link from "next/link";
import { Check, Info } from "lucide-react";
import { PRICING_TIERS } from "@/lib/siteConfig";

export default function Pricing() {
  return (
    <section id="pricing" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Access Tiers
          </p>
          <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#0b1220] sm:text-4xl">
            Simple plans built to scale with you
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Start small while exploring practical AI workflows, then expand as
            your team&rsquo;s automation and analytics needs grow.
          </p>
        </div>

        {/* Clear illustrative disclaimer */}
        <div className="mx-auto mt-6 flex max-w-2xl items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-center text-xs font-medium text-amber-900 sm:text-sm">
          <Info className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            All pricing and plan details below are illustrative placeholders in INR and subject to confirmation. No billing is collected here.
          </span>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative flex flex-col rounded-2xl p-7 transition-all duration-200 ${
                tier.featured
                  ? "border-2 border-emerald-500 bg-[#0b1220] text-white shadow-[0_20px_50px_rgba(11,18,32,0.18)]"
                  : "border border-slate-200 bg-white text-[#0b1220] shadow-[0_2px_10px_rgba(11,18,32,0.03)] hover:border-slate-300"
              }`}
            >
              {tier.featured && (
                <span className="absolute -top-3.5 left-7 inline-flex items-center rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-[#07111d] shadow-sm">
                  Recommended for Teams
                </span>
              )}

              <div>
                <h3
                  className={`font-display text-xl font-bold ${
                    tier.featured ? "text-white" : "text-[#0b1220]"
                  }`}
                >
                  {tier.name}
                </h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    tier.featured ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {tier.description}
                </p>
              </div>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span
                  className={`font-display text-4xl font-extrabold tracking-tight ${
                    tier.featured ? "text-white" : "text-[#0b1220]"
                  }`}
                >
                  {tier.priceLabel}
                </span>
                {tier.priceSuffix && (
                  <span
                    className={`text-sm font-medium ${
                      tier.featured ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {tier.priceSuffix}
                  </span>
                )}
              </div>
              <p
                className={`mt-1 text-xs ${
                  tier.featured ? "text-emerald-300/90" : "text-slate-500"
                }`}
              >
                {tier.note}
              </p>

              <ul
                className={`mt-7 flex-1 space-y-3 border-t pt-6 text-sm ${
                  tier.featured
                    ? "border-slate-800 text-slate-200"
                    : "border-slate-100 text-slate-700"
                }`}
              >
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        tier.featured ? "text-emerald-400" : "text-emerald-600"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href="/#contact"
                className={`mt-8 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                  tier.featured
                    ? "bg-emerald-500 text-[#07111d] hover:bg-emerald-400 focus-visible:ring-offset-[#0b1220]"
                    : "bg-[#0b1220] text-white hover:bg-[#16233b]"
                }`}
              >
                {tier.ctaLabel}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
