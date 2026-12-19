import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrandMark from "@/components/BrandMark";
import SignInCard from "@/components/SignInCard";
import { auth, isGoogleAuthConfigured } from "@/auth";

export const metadata = {
  title: "Sign In",
  description:
    "Sign in to your Kavya Labs workspace using Google OAuth.",
};

function sanitizeCallbackUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.startsWith("/") || rawUrl.startsWith("//")) {
    return "/workspace";
  }
  return rawUrl;
}

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params?.callbackUrl);
  const errorCode = typeof params?.error === "string" ? params.error : "";

  const session = await auth();
  if (session?.user) {
    redirect(callbackUrl);
  }

  const googleConfigured = isGoogleAuthConfigured();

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
              Sign in to Kavya Labs
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Use your Google account to access your protected Kavya Labs
              workspace.
            </p>
          </div>

          <SignInCard
            googleConfigured={googleConfigured}
            errorCode={errorCode}
            callbackUrl={callbackUrl}
          />

          <div className="mt-7 border-t border-slate-100 pt-5 text-center">
            <p className="text-xs text-slate-500">
              The public landing page and inquiry form remain accessible without
              signing in.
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
