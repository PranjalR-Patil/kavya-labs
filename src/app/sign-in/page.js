import Link from "next/link";
import { ArrowLeft, ShieldCheck, AlertCircle, Lock } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrandMark from "@/components/BrandMark";
import { isGoogleAuthConfigured, signIn } from "@/auth";

export const metadata = {
  title: "Sign In",
  description:
    "Sign in entry point for Kavya Labs (Google OAuth prepared for Week 2).",
};

export default function SignInPage() {
  const googleConfigured = isGoogleAuthConfigured();

  async function handleGoogleSignIn() {
    "use server";
    await signIn("google", { redirectTo: "/" });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center bg-slate-50/70 px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_12px_36px_rgba(11,18,32,0.06)]">
          <div className="flex flex-col items-center text-center">
            <BrandMark />
            <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0b1220]">
              Workspace Sign In
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Auth.js v5 with Google OAuth is prepared here for the upcoming
              Week 2 authentication milestone.
            </p>
          </div>

          {googleConfigured ? (
            <form action={handleGoogleSignIn} className="mt-7">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#0b1220] shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Continue with Google
              </button>
              <p className="mt-3 text-center text-xs text-slate-500">
                Redirects to Google&rsquo;s OAuth consent screen using the
                configured Auth.js v5 callback route.
              </p>
            </form>
          ) : (
            <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Google OAuth not configured yet</p>
                  <p className="mt-1 text-xs leading-relaxed text-amber-900">
                    To activate Google sign-in locally or on Vercel, add{" "}
                    <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                      AUTH_SECRET
                    </code>
                    ,{" "}
                    <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                      AUTH_GOOGLE_ID
                    </code>
                    , and{" "}
                    <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                      AUTH_GOOGLE_SECRET
                    </code>{" "}
                    to your environment variables. See the README for step-by-step
                    Google Cloud Console instructions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled
                className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white/70 px-4 py-2.5 text-sm font-semibold text-slate-500"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Continue with Google (Awaiting Credentials)
              </button>
            </div>
          )}

          <div className="mt-7 border-t border-slate-100 pt-5 text-center">
            <p className="text-xs text-slate-500">
              The public landing page and inquiry form do not require signing in.
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to landing page
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
