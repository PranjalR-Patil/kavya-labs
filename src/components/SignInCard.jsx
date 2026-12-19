"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { AlertCircle, Loader2, Lock } from "lucide-react";

const ERROR_MESSAGES = {
  AccessDenied:
    "Sign-in was cancelled or access was denied. You can try again whenever you're ready.",
  AccountDeactivated:
    "Your account has been deactivated by an administrator. Please contact Kavya Labs support if you believe this is an error.",
  SignUpsDisabled:
    "New account registrations are currently paused by the administrator.",
  OAuthSignin:
    "Could not start the Google sign-in flow. Please verify the OAuth configuration and try again.",
  OAuthCallbackError:
    "Google sign-in could not be completed. Please check your authorized redirect URI and try again.",
  OAuthAccountNotLinked:
    "This email is already associated with another sign-in method.",
  Configuration:
    "Authentication is not fully configured on the server yet. Please check your environment variables.",
  DatabaseError:
    "Your Google sign-in succeeded, but we could not save your profile to MongoDB. Please verify MONGODB_URI and try again.",
  Default:
    "An unexpected authentication error occurred. Please try again.",
};

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export default function SignInCard({
  googleConfigured,
  errorCode = "",
  callbackUrl = "/workspace",
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [clientError, setClientError] = useState("");

  const resolvedError =
    clientError ||
    (errorCode ? ERROR_MESSAGES[errorCode] || ERROR_MESSAGES.Default : "");

  async function handleGoogleSignIn() {
    if (isLoading || !googleConfigured) return;
    setClientError("");
    setIsLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setClientError(
        "Unable to initiate Google sign-in right now. Please try again."
      );
      setIsLoading(false);
    }
  }

  return (
    <div className="mt-7 space-y-4">
      {resolvedError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed">{resolvedError}</p>
        </div>
      )}

      {googleConfigured ? (
        <div>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#0b1220] shadow-sm transition-all hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isLoading ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin text-emerald-600"
                  aria-hidden="true"
                />
                Redirecting to Google...
              </>
            ) : (
              <>
                <GoogleIcon />
                Sign in with Google
              </>
            )}
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">
            Secure sign-in via Google OAuth 2.0. Your session persists across
            refreshes and page navigation.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Google OAuth not configured yet</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                Add{" "}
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
                to your environment variables to enable Google sign-in.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled
            className="mt-4 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white/70 px-4 py-2.5 text-sm font-semibold text-slate-500"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            Sign in with Google (Awaiting Credentials)
          </button>
        </div>
      )}
    </div>
  );
}
