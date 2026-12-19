import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { NAV_LINKS, SITE_CONFIG, SOLUTIONS } from "@/lib/siteConfig";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      id="footer"
      role="contentinfo"
      aria-label="Site footer"
      data-section="footer"
      className="border-t border-slate-800 bg-[#0b1220] text-slate-300"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <Link
              href="/#home"
              className="inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <BrandMark dark size="sm" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {SITE_CONFIG.description}
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Founded by {SITE_CONFIG.founder} • {SITE_CONFIG.location}
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={`/${link.href}`}
                    className="text-slate-400 transition-colors hover:text-emerald-300 focus:outline-none focus-visible:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/sign-in"
                  className="text-slate-400 transition-colors hover:text-emerald-300 focus:outline-none focus-visible:underline"
                >
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Solutions */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Solutions
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SOLUTIONS.map((solution) => (
                <li key={solution.id}>
                  <Link
                    href="/#solutions"
                    className="text-slate-400 transition-colors hover:text-emerald-300 focus:outline-none focus-visible:underline"
                  >
                    {solution.category}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/#features"
                  className="text-slate-400 transition-colors hover:text-emerald-300 focus:outline-none focus-visible:underline"
                >
                  Platform Features
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Contact (Placeholder)
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>{SITE_CONFIG.address}</li>
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="transition-colors hover:text-emerald-300 focus:outline-none focus-visible:underline"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li>{SITE_CONFIG.phone}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800/90 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. All rights reserved. Built as part of the ANDP Simulator Level 01 project.
          </p>
          <div className="flex items-center gap-6">
            <Link
              href="/privacy"
              className="transition-colors hover:text-slate-300 focus:outline-none focus-visible:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-slate-300 focus:outline-none focus-visible:underline"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
