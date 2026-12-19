"use client";

import { useEffect, useState } from "react";
import { Save, Loader2, CheckCircle2, AlertCircle, Info } from "lucide-react";

export default function SettingsPanel() {
  const [settings, setSettings] = useState({
    defaultNewUserRole: "viewer",
    allowNewGoogleSignUps: true,
    inquiryCaptureEnabled: true,
  });
  const [meta, setMeta] = useState({ updatedAt: null, updatedBy: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          throw new Error(json.message || "Failed to load settings.");
        }
        setSettings({
          defaultNewUserRole: json.settings.defaultNewUserRole || "viewer",
          allowNewGoogleSignUps: Boolean(json.settings.allowNewGoogleSignUps),
          inquiryCaptureEnabled: Boolean(json.settings.inquiryCaptureEnabled),
        });
        setMeta({
          updatedAt: json.settings.updatedAt,
          updatedBy: json.settings.updatedBy,
        });
      } catch (err) {
        setBanner({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setBanner(null);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || "Failed to update settings.");
      }
      setMeta({
        updatedAt: json.settings.updatedAt,
        updatedBy: json.settings.updatedBy,
      });
      setBanner({ type: "success", text: json.message });
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0b1220]">
          Administrative Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Configure workspace registration defaults and public inquiry intake.
          All changes are recorded in Audit Logs.
        </p>
      </div>

      {banner && (
        <div
          role={banner.type === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-xl border p-4 text-sm ${
            banner.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {banner.type === "error" ? (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        {loading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            Loading settings...
          </div>
        ) : (
          <>
            <div>
              <label
                htmlFor="default-role"
                className="block text-sm font-semibold text-[#0b1220]"
              >
                Default role for new Google sign-ins
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                New users signing in via Google OAuth receive this non-privileged
                role unless promoted by an admin or listed in{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
                  ADMIN_EMAILS
                </code>
                .
              </p>
              <select
                id="default-role"
                value={settings.defaultNewUserRole}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    defaultNewUserRole: e.target.value,
                  }))
                }
                className="mt-2 w-full max-w-xs rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="viewer">Viewer (Read-only)</option>
                <option value="analyst">Analyst (Analytics &amp; Reports)</option>
              </select>
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-slate-100 pt-5">
              <div>
                <label
                  htmlFor="allow-signups"
                  className="text-sm font-semibold text-[#0b1220]"
                >
                  Allow new Google OAuth sign-ups
                </label>
                <p className="mt-0.5 text-xs text-slate-500">
                  When disabled, existing active users can still sign in, but
                  new unregistered accounts are blocked.
                </p>
              </div>
              <input
                id="allow-signups"
                type="checkbox"
                checked={settings.allowNewGoogleSignUps}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    allowNewGoogleSignUps: e.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-start justify-between gap-4 border-t border-slate-100 pt-5">
              <div>
                <label
                  htmlFor="inquiry-capture"
                  className="text-sm font-semibold text-[#0b1220]"
                >
                  Enable public inquiry form submissions
                </label>
                <p className="mt-0.5 text-xs text-slate-500">
                  Controls whether the Week 1 landing page contact form accepts
                  new lead submissions.
                </p>
              </div>
              <input
                id="inquiry-capture"
                type="checkbox"
                checked={settings.inquiryCaptureEnabled}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    inquiryCaptureEnabled: e.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <p className="text-xs text-slate-500">
                {meta.updatedAt
                  ? `Last updated ${new Date(meta.updatedAt).toLocaleString("en-IN")} by ${meta.updatedBy || "Admin"}`
                  : "Using default settings"}
              </p>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0b1220] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#16233b] disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 text-emerald-400" />
                )}
                Save Settings
              </button>
            </div>
          </>
        )}
      </form>

      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
        <p className="leading-relaxed">
          <strong className="text-[#0b1220]">Admin Bootstrap:</strong> Server-side
          administrator elevation is controlled exclusively via the{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">
            ADMIN_EMAILS
          </code>{" "}
          environment variable (comma-separated emails) or by an existing
          administrator in the Users console. Users cannot promote themselves
          from client requests.
        </p>
      </div>
    </div>
  );
}
