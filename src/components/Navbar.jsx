"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Menu, X, ArrowUpRight, LogIn, LayoutDashboard, Shield } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import UserAvatar from "@/components/UserAvatar";
import SignOutButton from "@/components/SignOutButton";
import { NAV_LINKS } from "@/lib/siteConfig";

export default function Navbar() {
  const { data: session, status } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isAuthenticated = status === "authenticated" && Boolean(session?.user);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-200 ${
        scrolled
          ? "border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-[0_1px_12px_rgba(11,18,32,0.05)]"
          : "border-b border-transparent bg-white/90 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/#home"
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
          aria-label="Kavya Labs Home"
        >
          <BrandMark />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex md:items-center md:gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={`/${link.href}`}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0b1220] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop auth & CTA actions */}
        <div className="hidden md:flex md:items-center md:gap-2.5">
          {status === "loading" ? (
            <div
              className="h-9 w-28 animate-pulse rounded-lg bg-slate-100"
              aria-label="Checking authentication status"
            />
          ) : isAuthenticated ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm font-medium text-[#0b1220] transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <UserAvatar
                  src={session.user.image}
                  name={session.user.name}
                  email={session.user.email}
                  size="sm"
                />
                <span className="max-w-[130px] truncate">
                  {session.user.name || session.user.email}
                </span>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1220] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#16233b] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                <LayoutDashboard className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Dashboard
              </Link>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0b1220] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Shield className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Admin
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0b1220] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <LogIn className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Log In
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#0b1220] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                Sign Up
              </Link>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0b1220] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#16233b] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                Get Started
                <ArrowUpRight className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0b1220] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#0b1220] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <UserAvatar
                    src={session.user.image}
                    name={session.user.name}
                    email={session.user.email}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0b1220]">
                      {session.user.name || "Signed-in User"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {session.user.email}
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b1220] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16233b] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Dashboard
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b1220] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <Shield className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Admin Console
                </Link>
                <SignOutButton
                  className="w-full py-2.5"
                  onSignOutStart={() => setMenuOpen(false)}
                />
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#0b1220] transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <LogIn className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-[#0b1220] transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  Sign Up
                </Link>
                <Link
                  href="/#contact"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b1220] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16233b] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  Get Started
                  <ArrowUpRight className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
