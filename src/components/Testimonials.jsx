import { Quote, Info } from "lucide-react";
import { ILLUSTRATIVE_TESTIMONIALS } from "@/lib/siteConfig";

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="border-y border-slate-200/80 bg-slate-50/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Example Scenarios
          </p>
          <h2 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#0b1220] sm:text-4xl">
            How teams envision using Kavya Labs
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Preview cards illustrating typical team perspectives for design and
            evaluation purposes.
          </p>
        </div>

        <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600">
          <Info className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Illustrative sample content — not verified customer reviews or endorsements.</span>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ILLUSTRATIVE_TESTIMONIALS.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_rgba(11,18,32,0.03)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Quote className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  Sample • {item.tag}
                </span>
              </div>

              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                &ldquo;{item.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-[#0b1220]">
                  {item.author}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{item.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
