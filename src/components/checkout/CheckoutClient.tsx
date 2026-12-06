"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useCart, configSummary } from "@/components/cart/CartProvider";
import { useQuote, toItems } from "@/hooks/useQuote";
import { formatCents } from "@/lib/pricing/money";

const US_STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

export function CheckoutClient() {
  const sp = useSearchParams();
  const { lines, ready } = useCart();
  const [code, setCode] = useState(sp.get("code") ?? ""); const [applied, setApplied] = useState(sp.get("code") ?? "");
  const [ship, setShip] = useState<string>();
  const [billingSame, setBillingSame] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const idem = useMemo(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`), []);
  const { quote, loading } = useQuote(lines, ready, applied, ship);

  if (!ready) return <div className="container-x py-20"><div className="skeleton h-96" /></div>;
  if (!lines.length) return <section className="container-x py-24 text-center"><h1 className="h-display text-4xl">Your cart is empty</h1><Link href="/shop" className="btn-primary mt-6">Shop Jigs</Link></section>;

  const blocked = quote && (!quote.checkoutEnabled || !quote.shippingConfigured);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const addr = (p: string) => ({ line1: f[`${p}line1`], line2: f[`${p}line2`] || undefined, city: f[`${p}city`], state: f[`${p}state`], postalCode: f[`${p}postal`], country: "US" });
    setSubmitting(true); setProblems([]);
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        items: toItems(lines), discountCode: applied || undefined, shippingKey: ship ?? quote?.shippingMethod?.key,
        customer: { name: f.name, email: f.email, phone: f.phone || undefined },
        shippingAddress: addr("s_"), billingSame, billingAddress: billingSame ? undefined : addr("b_"), notes: f.notes || undefined, idempotencyKey: idem,
      }) });
      const j = await res.json();
      if (!res.ok || !j.success) { setProblems(j.problems ?? []); toast.error(j.error ?? "Checkout failed"); setSubmitting(false); return; }
      window.location.href = j.redirectUrl;
    } catch { toast.error("Network error"); setSubmitting(false); }
  }

  const Addr = ({ p }: { p: string }) => (
    <div className="grid gap-3 sm:grid-cols-6">
      <div className="sm:col-span-6"><label className="label" htmlFor={`${p}line1`}>Address</label><input id={`${p}line1`} name={`${p}line1`} required className="input" autoComplete={p === "s_" ? "shipping address-line1" : "billing address-line1"} /></div>
      <div className="sm:col-span-6"><label className="label" htmlFor={`${p}line2`}>Apt, suite (optional)</label><input id={`${p}line2`} name={`${p}line2`} className="input" /></div>
      <div className="sm:col-span-3"><label className="label" htmlFor={`${p}city`}>City</label><input id={`${p}city`} name={`${p}city`} required className="input" /></div>
      <div className="sm:col-span-1"><label className="label" htmlFor={`${p}state`}>State</label><select id={`${p}state`} name={`${p}state`} required className="input" defaultValue="CA">{US_STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="sm:col-span-2"><label className="label" htmlFor={`${p}postal`}>ZIP</label><input id={`${p}postal`} name={`${p}postal`} required inputMode="numeric" pattern="\d{5}(-\d{4})?" className="input" autoComplete="postal-code" /></div>
    </div>
  );

  return (
    <section className="container-x py-10">
      <h1 className="h-display text-5xl">Checkout</h1>
      <p className="mt-1 flex items-center gap-1 text-sm text-muted"><ShieldCheck className="h-4 w-4 text-glow" />Secure guest checkout — no account required.</p>
      {sp.get("cancelled") && <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">Payment was cancelled. Your cart is still here.</p>}
      {blocked && (
        <div role="alert" className="mt-6 rounded-lg border border-glow/40 bg-glow/5 p-5">
          <p className="font-display text-xl font-bold uppercase text-deep">Online checkout opens soon</p>
          <p className="mt-1 text-sm text-zinc-700">We&apos;re finalizing shipping and payment setup. To order now, <Link href="/contact" className="font-semibold text-deep underline">contact us</Link> with your cart details.</p>
        </div>
      )}
      <form onSubmit={onSubmit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
        <div className="space-y-8">
          <fieldset className="space-y-3"><legend className="h-display mb-2 text-2xl">Contact</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label" htmlFor="name">Full name</label><input id="name" name="name" required className="input" autoComplete="name" /></div>
              <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>
              <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" /></div>
            </div>
          </fieldset>
          <fieldset><legend className="h-display mb-3 text-2xl">Shipping Address</legend><Addr p="s_" /></fieldset>
          <fieldset>
            <legend className="h-display mb-3 text-2xl">Billing</legend>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={billingSame} onChange={(e) => setBillingSame(e.target.checked)} className="h-4 w-4 accent-glow" />Same as shipping address</label>
            {!billingSame && <div className="mt-3"><Addr p="b_" /></div>}
          </fieldset>
          <fieldset><legend className="h-display mb-3 text-2xl">Shipping Method</legend>
            {quote?.shippingMethods.length ? (
              <div className="space-y-2">{quote.shippingMethods.map((m) => (
                <label key={m.key} className={`flex cursor-pointer items-center justify-between rounded-lg border-2 p-4 ${(ship ?? quote.shippingMethod?.key) === m.key ? "border-glow bg-glow/5" : "border-line"}`}>
                  <span className="flex items-center gap-2"><input type="radio" name="ship" checked={(ship ?? quote.shippingMethod?.key) === m.key} onChange={() => setShip(m.key)} className="accent-glow" />{m.label}</span><span className="font-semibold">{formatCents(m.rateCents)}</span>
                </label>))}</div>
            ) : <p className="text-sm text-muted">Shipping options will appear here once configured.</p>}
          </fieldset>
          <div><label className="label" htmlFor="notes">Order notes (optional)</label><textarea id="notes" name="notes" maxLength={1000} className="textarea" /></div>
        </div>

        <aside className="h-fit rounded-xl border border-line bg-off p-6 lg:sticky lg:top-28">
          <h2 className="h-display text-2xl">Order Summary</h2>
          {(problems.length > 0 || (quote?.problems.length ?? 0) > 0) && (
            <div role="alert" className="mt-3 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle className="mr-1 inline h-4 w-4" />{[...problems, ...(quote?.problems ?? [])].map((p) => <p key={p}>{p}</p>)}<Link href="/cart" className="mt-1 inline-block font-semibold underline">Edit cart</Link></div>
          )}
          <ul className="mt-4 divide-y divide-line">
            {lines.map((l) => { const s = quote?.lines.find((q) => q.variantId === l.variantId); return (
              <li key={l.lineId} className="py-3 text-sm"><div className="flex justify-between gap-2"><span className="font-semibold">{l.quantity}× {l.name}</span><span>{formatCents((s?.unitCents ?? l.unitCents) * l.quantity)}</span></div><p className="text-xs text-muted">{configSummary(l.config).join(" · ")}</p></li>); })}
          </ul>
          <div className="mt-3 flex gap-2">
            <label htmlFor="co-code" className="sr-only">Discount code</label>
            <input id="co-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" className="input" />
            <button type="button" onClick={() => setApplied(code.trim())} className="btn-ghost h-11 text-base">Apply</button>
          </div>
          {quote?.discountError && <p className="mt-1 text-xs text-red-600">{quote.discountError}</p>}
          <dl className={`mt-4 space-y-1.5 text-sm ${loading ? "opacity-50" : ""}`}>
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCents(quote?.subtotalCents ?? 0)}</dd></div>
            {!!quote?.discountCents && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>−{formatCents(quote.discountCents)}</dd></div>}
            <div className="flex justify-between"><dt>Shipping</dt><dd>{quote?.shippingConfigured ? formatCents(quote.shippingCents) : "—"}</dd></div>
            <div className="flex justify-between"><dt>Tax</dt><dd>{formatCents(quote?.taxCents ?? 0)}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatCents(quote?.totalCents ?? 0)}</dd></div>
          </dl>
          <button disabled={submitting || loading || !quote || !!blocked || !!quote.problems.length} className="btn-primary mt-5 w-full">
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}Place Order
          </button>
          <p className="mt-2 text-center text-xs text-muted">Prices and stock are verified on our server. Card details are handled by our payment provider and never stored by us.</p>
        </aside>
      </form>
    </section>
  );
}
