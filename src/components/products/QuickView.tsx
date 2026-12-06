"use client";
import Link from "next/link";
import { useEffect } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import type { ProductCard } from "@/types/catalog";
import { ProductVisual } from "@/components/shared/ProductVisual";
import { formatCents } from "@/lib/pricing/money";

export function QuickView({ p, onClose }: { p: ProductCard; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const rows: [string, string][] = [
    ["Weights", p.weights.join(", ")], ["Hook", [...p.hookModels, ...p.hookSizes].join(", ")],
    ["Pack", p.packCounts.map((c) => (c === 1 ? "Single" : `${c}-pack`)).join(", ")],
    ...(p.skirts.length ? [["Skirts", p.skirts.join(", ")] as [string, string]] : []),
  ];
  return (
    <motion.div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={onClose}>
      <motion.div role="dialog" aria-modal="true" aria-label={p.name} onClick={(e) => e.stopPropagation()} initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }}
        className="relative grid w-full max-w-3xl overflow-hidden rounded-xl bg-white sm:grid-cols-2">
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/90"><X className="h-5 w-5" /></button>
        <div className="group relative aspect-square bg-off"><ProductVisual image={p.image} alt={p.name} family={p.family} color={p.colors[0]?.swatch} sizes="400px" /></div>
        <div className="flex flex-col p-6">
          <h2 className="h-display text-3xl">{p.name}</h2>
          {p.startingPriceCents != null && <p className="mt-2 font-display text-3xl font-extrabold text-deep">{p.weights.length > 1 && <span className="mr-1 text-sm text-muted">from</span>}{formatCents(p.startingPriceCents)}</p>}
          <dl className="mt-4 space-y-2 text-sm">{rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-2"><dt className="w-20 shrink-0 text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
          {p.colors.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{p.colors.map((c) => <span key={c.id} className="flex items-center gap-1.5 rounded-full border border-line px-2 py-1 text-xs"><span className="h-3.5 w-3.5 rounded-full border" style={{ background: c.swatch }} />{c.name}</span>)}</div>}
          <Link href={p.customBuildable ? "/build-your-jig" : `/shop/${p.slug}`} className="btn-primary mt-auto w-full">{p.customBuildable ? "Build Yours" : "Choose Options"}</Link>
          <Link href={`/shop/${p.slug}`} className="mt-2 text-center text-sm font-semibold text-deep hover:underline">View full details</Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
