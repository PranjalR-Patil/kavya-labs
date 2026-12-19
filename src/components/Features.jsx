import { Workflow, BarChart3, Sparkles, PlugZap, Check } from "lucide-react";
import { FEATURES } from "@/lib/siteConfig";

const ICON_MAP = {
  Workflow,
  BarChart3,
  Sparkles,
  PlugZap,
};

export default function Features() {
  return (
    <section
      id="features"
      aria-label="Features"
      data-section="features"
      className="bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Platform Capabilities
          </p>
          <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#0b1220] sm:text-4xl">
            Core features built for everyday work
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Focused, practical building blocks that help your team remove manual
            friction without adding unnecessary complexity.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const IconComponent = ICON_MAP[feature.icon] || Sparkles;
            return (
              <article
                key={feature.id}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(11,18,32,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300/80 hover:shadow-[0_12px_28px_rgba(11,18,32,0.07)]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 transition-colors group-hover:bg-[#0b1220] group-hover:text-emerald-400 group-hover:ring-[#0b1220]">
                  <IconComponent className="h-5 w-5" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-display text-lg font-semibold text-[#0b1220]">
                  {feature.title}
                </h3>

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>

                <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{feature.highlight}</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
