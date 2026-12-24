import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BrandMark from "@/components/BrandMark";
import LoginForm from "@/components/LoginForm";
import { auth, isGoogleAuthConfigured } from "@/auth";

export const metadata = {
  title: "Log In",
  description: "Log in to your Kavya Labs account with email and password or Google OAuth.",
};

function sanitizeCallbackUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.startsWith("/") || rawUrl.startsWith("//")) {
    return "/dashboard";
  }
  return rawUrl;
}

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params?.callbackUrl);
  const errorCode = typeof params?.error === "string" ? params.error : "";
  const registered = params?.registered === "1";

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
              Log in to Kavya Labs
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Sign in with your email and password or Google account to access your dashboard.
            </p>
          </div>

          <LoginForm
            googleConfigured={googleConfigured}
            errorCode={errorCode}
            registered={registered}
            callbackUrl={callbackUrl}
          />

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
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
