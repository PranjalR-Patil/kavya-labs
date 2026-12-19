import { Layers, LineChart, BookOpenCheck, ArrowRight, CircleAlert, Sparkles } from "lucide-react";
import Link from "next/link";
import { SOLUTIONS } from "@/lib/siteConfig";

const ICON_MAP = {
  Layers,
  LineChart,
  BookOpenCheck,
};

export default function Solutions() {
  return (
    <section
      id="solutions"
      className="border-y border-slate-200/80 bg-slate-50/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
              Practical Solutions
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#0b1220] sm:text-4xl">
              Designed around real business bottlenecks
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Start with a focused operational problem and adopt AI where it makes
              daily execution clearer, calmer, and easier to maintain.
            </p>
          </div>

          <Link
            href="/#contact"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-emerald-700 transition-colors hover:text-emerald-800 focus:outline-none focus-visible:underline"
          >
            Discuss a use case
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SOLUTIONS.map((solution) => {
            const IconComponent = ICON_MAP[solution.icon] || Layers;
            return (
              <article
                key={solution.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_2px_12px_rgba(11,18,32,0.03)] transition-all duration-200 hover:border-slate-300 hover:shadow-[0_12px_28px_rgba(11,18,32,0.06)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b1220] text-emerald-400">
                    <IconComponent className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {solution.category}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-xl font-bold leading-snug text-[#0b1220]">
                  {solution.title}
                </h3>

                <div className="mt-5 space-y-4">
                  <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <CircleAlert className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      The challenge
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {solution.problem}
                    </p>
                  </div>

                  <div className="rounded-xl bg-emerald-50/70 p-4 ring-1 ring-emerald-200/70">
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-800">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Expected benefit
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                      {solution.benefit}
                    </p>
                  </div>
                </div>

                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-sm text-slate-600">
                  {solution.capabilities.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
