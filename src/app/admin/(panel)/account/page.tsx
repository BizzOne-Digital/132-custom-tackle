"use client";
import { useState } from "react";
import { toast } from "sonner";
import { api, PageTitle } from "@/components/admin/api";

export default function Account() {
  const [busy, setBusy] = useState(false); const [cleanup, setCleanup] = useState<string[] | null>(null);
  return (
    <div className="max-w-xl">
      <PageTitle title="Admin Account" />
      <form className="space-y-3 rounded-lg border border-line bg-white p-6" onSubmit={async (e) => {
        e.preventDefault(); const f = new FormData(e.currentTarget);
        if (f.get("next") !== f.get("confirm")) return toast.error("Passwords don't match");
        setBusy(true); const j = await api<{ message: string }>("/api/admin/account", "POST", { current: f.get("current"), next: f.get("next"), revokeOthers: f.get("revoke") === "on" }); setBusy(false);
        if (j) { toast.success(j.message); (e.target as HTMLFormElement).reset(); }
      }}>
        <h2 className="font-semibold">Change password</h2>
        <div><label className="label" htmlFor="c">Current password</label><input id="c" name="current" type="password" required className="input" autoComplete="current-password" /></div>
        <div><label className="label" htmlFor="n">New password (12+ characters)</label><input id="n" name="next" type="password" minLength={12} required className="input" autoComplete="new-password" /></div>
        <div><label className="label" htmlFor="cf">Confirm new password</label><input id="cf" name="confirm" type="password" required className="input" autoComplete="new-password" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="revoke" className="accent-glow" />Sign out all sessions</label>
        <button disabled={busy} className="btn-primary h-10 text-base">Update Password</button>
      </form>
      <div className="mt-6 rounded-lg border border-line bg-white p-6">
        <h2 className="font-semibold">Image storage maintenance</h2>
        <p className="mt-1 text-sm text-muted">Find uploaded images that are no longer referenced and abandoned private submission photos.</p>
        <div className="mt-3 flex gap-2">
          <button onClick={async () => { const j = await api<{ removed: string[] }>("/api/admin/uploads-cleanup?dry=1", "POST"); if (j) setCleanup(j.removed); }} className="btn-ghost h-10 text-sm">Preview orphans</button>
          <button onClick={async () => { if (!confirm("Delete all orphaned images?")) return; const j = await api<{ removed: string[] }>("/api/admin/uploads-cleanup", "POST"); if (j) { toast.success(`Removed ${j.removed.length}`); setCleanup([]); } }} className="btn-dark h-10 text-sm">Delete orphans</button>
        </div>
        {cleanup && <p className="mt-3 text-sm">{cleanup.length} orphaned file(s){cleanup.length > 0 && `: ${cleanup.slice(0, 10).join(", ")}${cleanup.length > 10 ? "…" : ""}`}</p>}
      </div>
    </div>
  );
}
