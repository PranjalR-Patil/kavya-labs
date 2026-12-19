"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { LogOut, Loader2 } from "lucide-react";

export default function SignOutButton({
  className = "",
  variant = "outline",
  onSignOutStart,
}) {
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    if (onSignOutStart) onSignOutStart();
    try {
      await signOut({ callbackUrl: "/" });
    } catch {
      setIsSigningOut(false);
    }
  }

  const baseStyles =
    variant === "dark"
      ? "border border-slate-700 bg-slate-900 text-white hover:bg-slate-800"
      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-[#0b1220]";

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 ${baseStyles} ${className}`}
    >
      {isSigningOut ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Signing out...
        </>
      ) : (
        <>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </>
      )}
    </button>
  );
}
