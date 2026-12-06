"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye, ShoppingCart, Settings2 } from "lucide-react";
import type { ProductCard as P } from "@/types/catalog";
import { formatCents } from "@/lib/pricing/money";
import { ProductVisual } from "@/components/shared/ProductVisual";
import { QuickView } from "./QuickView";
import { useCart } from "@/components/cart/CartProvider";

export function ProductCard({ p, priority }: { p: P; priority?: boolean }) {
  const [qv, setQv] = useState(false);
  const { add } = useCart();
  const color = p.colors[0]?.swatch;
  const meta = [p.packLabel ?? (p.packCounts.length === 1 ? (p.packCounts[0] === 1 ? "Single" : `${p.packCounts[0]}-Pack`) : null),
    p.weights.length === 1 ? p.weights[0] : p.weights.length ? `${p.weights[0]} – ${p.weights.at(-1)}` : null,
    p.hookModels.length ? p.hookModels.map((h) => h.split(" (")[0]).join(" or ") : p.hookSizes.join(", ")].filter(Boolean);

  // direct add only when all variant selections are known
  const canDirectAdd = !!p.singleVariantId && p.startingPriceCents != null && p.inStock;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:border-glow hover:shadow-[0_18px_40px_-18px_rgba(168,85,247,.55)]">
      <Link href={`/shop/${p.slug}`} className="relative block aspect-[4/3] bg-gradient-to-b from-white to-off" aria-label={p.name}>
        <ProductVisual image={p.image} alt={p.name} family={p.family} color={color} priority={priority} />
        {!p.inStock && <span className="chip absolute left-3 top-3 bg-ink text-white">Sold Out</span>}
        {p.collections.includes("limited-drops") && <span className="chip absolute right-3 top-3 bg-glow text-white">Limited</span>}
      </Link>
      <button onClick={() => setQv(true)} className="absolute right-3 top-3 hidden h-9 items-center gap-1 rounded-md bg-ink/85 px-3 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 sm:flex" aria-label={`Quick view ${p.name}`}>
        <Eye className="h-4 w-4" /> Quick View
      </button>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-xl font-bold leading-tight"><Link href={`/shop/${p.slug}`} className="hover:text-deep">{p.name}</Link></h3>
        <p className="mt-1 text-sm text-muted">{meta.join("  |  ")}</p>
        {p.colors.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Available colors">
            {p.colors.slice(0, 8).map((c) => (
              <li key={c.id} title={c.name}><span className="block h-5 w-5 rounded-full border border-zinc-300 shadow-inner" style={{ background: c.swatch }} /><span className="sr-only">{c.name}</span></li>
            ))}
            {p.colors.length > 8 && <li className="text-xs text-muted">+{p.colors.length - 8}</li>}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            {p.startingPriceCents != null ? (
              <p className="font-display text-3xl font-extrabold text-deep">
                {p.weights.length > 1 && <span className="mr-1 text-sm font-semibold text-muted">from</span>}{formatCents(p.startingPriceCents)}
              </p>
            ) : <p className="text-sm font-semibold text-muted">Pricing coming soon</p>}
            <p className={`text-xs font-semibold ${p.inStock ? "text-emerald-700" : "text-muted"}`}>{p.inStock ? "In stock" : "Out of stock"}</p>
          </div>
          {canDirectAdd ? (
            <button className="btn-primary h-10 px-4 text-base" onClick={() => add({
              productId: p.id, variantId: p.singleVariantId!, slug: p.slug, name: p.name, image: p.image, family: p.family,
              quantity: 1, unitCents: p.startingPriceCents!, config: { weightLabel: p.weights[0], hookSize: p.hookSizes[0], colorId: p.colors[0]?.id, colorName: p.colors[0]?.name, packLabel: p.packLabel },
            })}><ShoppingCart className="h-4 w-4" />Add</button>
          ) : (
            <Link href={p.customBuildable ? "/build-your-jig" : `/shop/${p.slug}`} className="btn-dark h-10 px-4 text-base"><Settings2 className="h-4 w-4" />Configure</Link>
          )}
        </div>
      </div>
      {qv && <QuickView p={p} onClose={() => setQv(false)} />}
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <div className="skeleton aspect-[4/3] rounded-none" />
      <div className="space-y-2 p-4"><div className="skeleton h-5 w-3/4" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-8 w-24" /></div>
    </div>
  );
}
