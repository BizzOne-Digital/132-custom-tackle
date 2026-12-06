"use client";
import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { OrderView } from "@/components/checkout/OrderView";
import type { PublicOrder } from "@/services/orders";

export default function TrackOrder() {
  const [o, setO] = useState<PublicOrder | null>(null); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  return (
    <section className="container-x py-14">
      {o ? <><OrderView o={o} /><div className="mt-8 text-center"><button onClick={() => setO(null)} className="btn-ghost">Track another order</button></div></> : (
        <div className="mx-auto max-w-md">
          <h1 className="h-display text-5xl">Track Order</h1>
          <p className="mt-2 text-muted">Enter your order number and the email used at checkout.</p>
          <form className="mt-6 space-y-3" onSubmit={async (e) => {
            e.preventDefault(); setLoading(true); setErr("");
            const f = Object.fromEntries(new FormData(e.currentTarget).entries());
            const r = await fetch("/api/orders/lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
            const j = await r.json(); setLoading(false);
            if (j.success) setO(j.order); else setErr(j.error);
          }}>
            <div><label className="label" htmlFor="on">Order number</label><input id="on" name="orderNumber" required placeholder="132-261206-ABC123" className="input uppercase" /></div>
            <div><label className="label" htmlFor="em">Email</label><input id="em" name="email" type="email" required className="input" /></div>
            {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
            <button disabled={loading} className="btn-primary w-full">{loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Search className="h-4 w-4" />}Find Order</button>
          </form>
        </div>
      )}
    </section>
  );
}
