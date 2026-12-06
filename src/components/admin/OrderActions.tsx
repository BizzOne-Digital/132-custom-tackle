"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ORDER_STATUSES } from "@/lib/constants";
import { api } from "./api";

export function OrderActions({ id, status, paymentStatus, adminNotes, tracking }: { id: string; status: string; paymentStatus: string; adminNotes: string; tracking: { carrier: string; number: string; url: string } }) {
  const router = useRouter();
  const [s, setS] = useState(status); const [notes, setNotes] = useState(adminNotes); const [t, setT] = useState(tracking); const [notify, setNotify] = useState(true); const [busy, setBusy] = useState(false);
  async function save(extra: Record<string, unknown> = {}) {
    if (["cancelled", "refunded"].includes(s) && s !== status && !confirm(`Mark as ${s}? Reserved inventory will be released.`)) return;
    setBusy(true);
    const j = await api<{ emailStatus?: string }>(`/api/admin/orders/${id}`, "PATCH", { status: s !== status ? s : undefined, adminNotes: notes, tracking: t.number ? t : undefined, notify, ...extra });
    setBusy(false);
    if (j) { toast.success(`Order updated${j.emailStatus ? ` · email ${j.emailStatus}` : ""}`); router.refresh(); }
  }
  return (
    <section className="space-y-3 rounded-lg border border-line bg-white p-5 text-sm">
      <h2 className="font-semibold">Update Order</h2>
      {paymentStatus !== "paid" && <button disabled={busy} onClick={() => { if (confirm("Confirm payment has been received?")) save({ markPaid: true }); }} className="btn-primary h-10 w-full text-base">Mark as Paid</button>}
      <div><label className="label" htmlFor="st">Status</label><select id="st" value={s} onChange={(e) => setS(e.target.value)} className="input">{ORDER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <div className="grid grid-cols-2 gap-2"><div><label className="label" htmlFor="tc">Carrier</label><input id="tc" value={t.carrier} onChange={(e) => setT({ ...t, carrier: e.target.value })} className="input" /></div><div><label className="label" htmlFor="tn">Tracking #</label><input id="tn" value={t.number} onChange={(e) => setT({ ...t, number: e.target.value })} className="input" /></div></div>
      <div><label className="label" htmlFor="tu">Tracking URL</label><input id="tu" value={t.url} onChange={(e) => setT({ ...t, url: e.target.value })} className="input" /></div>
      <div><label className="label" htmlFor="an">Admin notes (private)</label><textarea id="an" value={notes} onChange={(e) => setNotes(e.target.value)} className="textarea" /></div>
      <label className="flex items-center gap-2"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="accent-glow" />Email customer on status change</label>
      <button disabled={busy} onClick={() => save()} className="btn-dark h-10 w-full text-base">Save Changes</button>
    </section>
  );
}
