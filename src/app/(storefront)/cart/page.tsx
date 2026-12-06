"use client";
import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, ShoppingCart, Trash2, Tag } from "lucide-react";
import { useCart, configSummary } from "@/components/cart/CartProvider";
import { Qty } from "@/components/cart/CartDrawer";
import { ProductVisual } from "@/components/shared/ProductVisual";
import { formatCents } from "@/lib/pricing/money";
import { useQuote } from "@/hooks/useQuote";

export default function CartPage() {
  const { lines, ready, setQty, remove } = useCart();
  const [code, setCode] = useState(""); const [applied, setApplied] = useState("");
  const { quote, loading } = useQuote(lines, ready, applied);
  if (!ready) return <div className="container-x py-20"><div className="skeleton h-40" /></div>;
  if (!lines.length) return (
    <section className="container-x py-24 text-center">
      <ShoppingCart className="mx-auto h-16 w-16 text-glow" />
      <h1 className="h-display mt-4 text-5xl">Your Cart is Empty</h1>
      <div className="mt-6 flex justify-center gap-3"><Link href="/shop" className="btn-primary">Shop Jigs</Link><Link href="/build-your-jig" className="btn-ghost">Build Your Jig</Link></div>
    </section>
  );
  return (
    <section className="container-x py-12">
      <h1 className="h-display text-5xl">Your Cart</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          {quote?.problems.length ? <div role="alert" className="mb-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle className="mr-1 inline h-4 w-4" />{quote.problems.map((p) => <p key={p}>{p}</p>)}</div> : null}
          <ul className="divide-y divide-line border-y border-line">
            {lines.map((l) => {
              const server = quote?.lines.find((q) => q.variantId === l.variantId);
              const priceChanged = server && server.unitCents !== l.unitCents;
              return (
                <li key={l.lineId} className="flex gap-4 py-5">
                  <Link href={`/shop/${l.slug}`} className="group relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-off sm:h-28 sm:w-28"><ProductVisual image={l.image} alt={l.name} family={l.family} sizes="112px" /></Link>
                  <div className="flex-1">
                    <div className="flex justify-between gap-3"><p className="font-display text-xl font-bold">{l.name}</p><p className="font-semibold">{formatCents((server?.unitCents ?? l.unitCents) * l.quantity)}</p></div>
                    <ul className="mt-1 flex flex-wrap gap-1.5">{configSummary(l.config).map((c) => <li key={c} className="chip bg-off text-zinc-700">{c}</li>)}</ul>
                    {priceChanged && <p className="mt-1 text-xs font-semibold text-amber-700">Price updated to {formatCents(server!.unitCents)}</p>}
                    <div className="mt-3 flex items-center gap-4"><Qty value={l.quantity} onChange={(q) => setQty(l.lineId, q)} /><button onClick={() => remove(l.lineId)} className="flex items-center gap-1 text-sm text-muted hover:text-ink"><Trash2 className="h-4 w-4" />Remove</button></div>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link href="/shop" className="mt-6 inline-block font-semibold text-deep hover:underline">← Continue Shopping</Link>
        </div>
        <aside className="h-fit rounded-xl border border-line p-6 lg:sticky lg:top-28">
          <h2 className="h-display text-2xl">Summary</h2>
          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); setApplied(code.trim()); }}>
            <label htmlFor="code" className="sr-only">Discount code</label>
            <div className="relative flex-1"><Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" className="input pl-9" /></div>
            <button className="btn-ghost h-11 text-base">Apply</button>
          </form>
          {quote?.discountError && <p className="mt-1 text-xs text-red-600">{quote.discountError}</p>}
          <dl className={`mt-5 space-y-2 text-sm ${loading ? "opacity-60" : ""}`}>
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCents(quote?.subtotalCents ?? 0)}</dd></div>
            {!!quote?.discountCents && <div className="flex justify-between text-emerald-700"><dt>Discount ({quote.discountCode})</dt><dd>−{formatCents(quote.discountCents)}</dd></div>}
            <div className="flex justify-between text-muted"><dt>Shipping & tax</dt><dd>At checkout</dd></div>
          </dl>
          <Link href={`/checkout${applied ? `?code=${encodeURIComponent(applied)}` : ""}`} className="btn-primary mt-6 w-full">Checkout</Link>
          <p className="mt-2 text-center text-xs text-muted">Guest checkout — no account needed.</p>
        </aside>
      </div>
    </section>
  );
}
