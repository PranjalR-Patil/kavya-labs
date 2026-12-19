import Link from "next/link";
import {
  ArrowRight,
  ArrowDownRight,
  CheckCircle2,
  Workflow,
  BarChart3,
  MessageSquareText,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

export default function Hero() {
  return (
    <section
      id="home"
      aria-label="Hero"
      data-section="hero"
      className="relative overflow-hidden bg-[#0b1220] text-white"
    >
      {/* Subtle grid and ambient emerald/navy radial highlights */}
      <div className="bg-hero-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 right-[-10%] h-[420px] w-[420px] rounded-full bg-emerald-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-[-160px] left-[-8%] h-[360px] w-[360px] rounded-full bg-sky-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-18">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left column: Value proposition */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              Kavya Labs • Bengaluru, India
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.5rem]">
              Make Your Business{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Smarter with AI.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Kavya Labs helps teams automate repetitive work, uncover actionable
              insights, and build more efficient workflows using practical AI
              solutions.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link
                id="hero-cta"
                href="/#contact"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-7 py-4 text-base font-bold text-[#051018] shadow-[0_10px_28px_rgba(52,211,153,0.35)] ring-2 ring-emerald-300/40 transition-all hover:bg-emerald-300 hover:shadow-[0_12px_32px_rgba(52,211,153,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1220]"
              >
                Get Started Free
                <ArrowRight className="h-4.5 w-4.5" aria-hidden="true" />
              </Link>
              <Link
                href="/#features"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-white/10 px-6 py-4 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1220]"
              >
                Explore Solutions
                <ArrowDownRight className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Practical workflow design
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Human-in-the-loop review
              </span>
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Built for growing teams
              </span>
            </div>
          </div>

          {/* Right column: Product workspace preview illustration */}
          <div className="lg:col-span-6">
            <div
              className="relative mx-auto max-w-xl rounded-2xl border border-slate-700/80 bg-[#101a2e]/95 p-4 shadow-[0_24px_64px_rgba(0,0,0,0.45)] sm:p-5"
              role="img"
              aria-label="Illustrative preview of the Kavya Labs AI workspace showing automated intake workflows, data insights summary, and assistant activity."
            >
              {/* Window chrome */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" aria-hidden="true" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" aria-hidden="true" />
                  <span className="ml-2 text-xs font-medium text-slate-300">
                    Kavya Workspace
                  </span>
                </div>
                <span className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                  Illustrative Preview
                </span>
              </div>

              {/* Workspace grid */}
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                {/* Active workflow card */}
                <div className="rounded-xl border border-slate-700/70 bg-[#0b1324] p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                      <Workflow className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      Active Blueprint
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">
                    Lead &amp; Ticket Intake
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Validates submissions, tags inquiry priority, and routes for team review.
                  </p>
                  <div className="mt-3.5 space-y-2">
                    {[
                      { label: "Schema validation", state: "Ready" },
                      { label: "MongoDB persistence", state: "Connected" },
                      { label: "Summary digest", state: "Scheduled" },
                    ].map((step) => (
                      <div
                        key={step.label}
                        className="flex items-center justify-between rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="text-slate-300">{step.label}</span>
                        <span className="font-medium text-emerald-400">{step.state}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Data insights card */}
                <div className="rounded-xl border border-slate-700/70 bg-[#0b1324] p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
                      <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-medium text-slate-400">
                      Weekly Brief
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">
                    Operational Overview
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    Structured snapshot combining workflow queues and inquiry topics.
                  </p>
                  {/* Decorative bar visualization */}
                  <div className="mt-4 flex h-20 items-end gap-2 rounded-lg bg-slate-900/70 p-3">
                    {[38, 62, 50, 78, 66, 88, 72].map((height, idx) => (
                      <div
                        key={idx}
                        className="flex-1 rounded-t-sm bg-gradient-to-t from-emerald-600/70 to-emerald-300/90"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Mon</span>
                    <span>Thu</span>
                    <span>Sun</span>
                  </div>
                </div>
              </div>

              {/* Assistant strip */}
              <div className="mt-3.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
                    <MessageSquareText className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-emerald-200">
                      Assistant Summary • Example Prompt
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      &ldquo;Group new incoming requests by solution category and prepare a concise agenda for the operations review meeting.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
