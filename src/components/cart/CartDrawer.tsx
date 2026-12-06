"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useCart, configSummary } from "./CartProvider";
import { formatCents } from "@/lib/pricing/money";
import { ProductVisual } from "@/components/shared/ProductVisual";

export function CartDrawer() {
  const { open, setOpen, lines, setQty, remove, subtotalCents } = useCart();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [setOpen]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside role="dialog" aria-modal="true" aria-label="Shopping cart"
            className="fixed inset-y-0 right-0 z-[70] flex h-dvh w-full max-w-md flex-col bg-white shadow-2xl"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 32, stiffness: 320 }}>
            <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
              <h2 className="h-display text-2xl">Your Cart</h2>
              <button onClick={() => setOpen(false)} aria-label="Close cart" className="grid h-10 w-10 place-items-center"><X /></button>
            </div>
            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
                <ShoppingCart className="h-14 w-14 text-glow" />
                <p className="h-display text-2xl">Your cart is empty</p>
                <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary">Shop Jigs</Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {lines.map((l) => (
                    <li key={l.lineId} className="flex gap-3 py-4">
                      <div className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-off"><ProductVisual image={l.image} alt={l.name} family={l.family} sizes="80px" /></div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-tight">{l.name}</p>
                        <p className="mt-1 text-xs text-muted">{configSummary(l.config).join(" · ")}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <Qty value={l.quantity} onChange={(q) => setQty(l.lineId, q)} />
                          <span className="font-semibold">{formatCents(l.unitCents * l.quantity)}</span>
                        </div>
                      </div>
                      <button onClick={() => remove(l.lineId)} aria-label={`Remove ${l.name}`} className="self-start p-1 text-muted hover:text-ink"><Trash2 className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line p-5">
                  <div className="flex justify-between text-lg font-semibold"><span>Subtotal</span><span>{formatCents(subtotalCents)}</span></div>
                  <p className="mt-1 text-xs text-muted">Prices and stock are re-verified at checkout. Shipping & tax calculated at checkout.</p>
                  <div className="mt-4 grid gap-2">
                    <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">Checkout</Link>
                    <Link href="/cart" onClick={() => setOpen(false)} className="btn-ghost w-full">View Cart</Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Qty({ value, onChange, max = 50 }: { value: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className="inline-flex h-9 items-center rounded-md border border-line">
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(value - 1)} disabled={value <= 1} className="grid h-full w-9 place-items-center disabled:opacity-30"><Minus className="h-3.5 w-3.5" /></button>
      <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(value + 1)} disabled={value >= max} className="grid h-full w-9 place-items-center disabled:opacity-30"><Plus className="h-3.5 w-3.5" /></button>
    </div>
  );
}
