"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine } from "@/types/catalog";

const KEY = "ct132_cart_v1";
type Ctx = {
  lines: CartLine[]; count: number; subtotalCents: number; ready: boolean;
  add: (l: Omit<CartLine, "lineId">) => void; setQty: (id: string, q: number) => void; remove: (id: string) => void; clear: () => void;
  open: boolean; setOpen: (o: boolean) => void;
};
const CartCtx = createContext<Ctx | null>(null);

/** Distinct custom configurations → distinct line items. */
export const lineIdOf = (l: Omit<CartLine, "lineId">) =>
  [l.productId, l.variantId, l.config.colorId, l.config.headColorId, l.config.skirtId].map((x) => x ?? "-").join(":");

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch {}
    setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY && e.newValue) setLines(JSON.parse(e.newValue)); };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(lines)); }, [lines, ready]);

  const add = useCallback((l: Omit<CartLine, "lineId">) => {
    const lineId = lineIdOf(l);
    setLines((cur) => {
      const ex = cur.find((c) => c.lineId === lineId);
      if (ex) return cur.map((c) => (c.lineId === lineId ? { ...c, quantity: Math.min(50, c.quantity + l.quantity) } : c));
      return [...cur, { ...l, lineId }];
    });
    setOpen(true);
  }, []);
  const setQty = useCallback((id: string, q: number) => setLines((c) => c.map((l) => (l.lineId === id ? { ...l, quantity: Math.max(1, Math.min(50, q)) } : l))), []);
  const remove = useCallback((id: string) => setLines((c) => c.filter((l) => l.lineId !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => ({
    lines, ready, open, setOpen, add, setQty, remove, clear,
    count: lines.reduce((a, l) => a + l.quantity, 0),
    subtotalCents: lines.reduce((a, l) => a + l.quantity * l.unitCents, 0),
  }), [lines, ready, open, add, setQty, remove, clear]);
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}

export function configSummary(c: CartLine["config"]) {
  return [c.weightLabel, c.hookModel, c.hookSize && `Hook ${c.hookSize}`, c.colorName, c.headColorName && `Head: ${c.headColorName}`, c.skirtName && `Skirt: ${c.skirtName}`, c.packLabel]
    .filter(Boolean) as string[];
}
