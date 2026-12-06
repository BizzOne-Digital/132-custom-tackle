"use client";
import { useEffect, useState } from "react";
import type { CartLine } from "@/types/catalog";

export type Quote = {
  lines: { productId: string; variantId: string; name: string; quantity: number; unitCents: number; totalCents: number; config: Record<string, unknown> }[];
  problems: string[]; subtotalCents: number; discountCents: number; discountCode?: string; discountError?: string;
  shippingMethods: { key: string; label: string; rateCents: number }[]; shippingMethod?: { key: string; label: string };
  shippingConfigured: boolean; shippingCents: number; taxCents: number; totalCents: number; checkoutEnabled: boolean;
};

export const toItems = (lines: CartLine[]) => lines.map((l) => ({
  productId: l.productId, variantId: l.variantId, colorId: l.config.colorId, headColorId: l.config.headColorId, skirtId: l.config.skirtId, quantity: l.quantity,
}));

/** Server-revalidated quote: authoritative prices, stock, discount, shipping, tax. */
export function useQuote(lines: CartLine[], ready: boolean, discountCode?: string, shippingKey?: string) {
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const key = JSON.stringify([toItems(lines), discountCode, shippingKey]);
  useEffect(() => {
    if (!ready || !lines.length) { setQuote(null); return; }
    const ctrl = new AbortController(); setLoading(true); setError(null);
    fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal, body: JSON.stringify({ items: toItems(lines), discountCode: discountCode || undefined, shippingKey }) })
      .then((r) => r.json()).then((j) => { if (j.success) setQuote(j.quote); else setError(j.error); })
      .catch((e) => { if (e.name !== "AbortError") setError("Couldn't verify cart. Check your connection."); })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [key, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return { quote, loading, error };
}
