"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Check, ShoppingCart, Zap } from "lucide-react";
import type { ProductDetail } from "@/types/catalog";
import { formatCents } from "@/lib/pricing/money";
import { useCart } from "@/components/cart/CartProvider";
import { Qty } from "@/components/cart/CartDrawer";
import { HOOK_SIZES } from "@/lib/constants";

export function ProductConfigurator({ p, onColor }: { p: ProductDetail; onColor?: (hex: string) => void }) {
  const { add, setOpen } = useCart();
  const router = useRouter();
  const V = p.variants;
  const uniqBy = <T, K>(a: T[], k: (x: T) => K) => a.filter((x, i) => a.findIndex((y) => k(y) === k(x)) === i);

  const weights = uniqBy(V, (v) => v.weightKey);
  const [weight, setWeight] = useState(weights.length === 1 ? weights[0].weightKey : "");
  const hookModels = uniqBy(V.filter((v) => v.weightKey === weight && v.hookModelKey), (v) => v.hookModelKey);
  const [hookModel, setHookModel] = useState("");
  const sizes = HOOK_SIZES.filter((s) => V.some((v) => v.weightKey === weight && (!hookModels.length || v.hookModelKey === hookModel) && v.hookSize === s));
  const [hookSize, setHookSize] = useState("");
  const packs = uniqBy(V.filter((v) => v.weightKey === weight && v.hookSize === hookSize && (!hookModels.length || v.hookModelKey === hookModel)), (v) => v.packKey);
  const [pack, setPack] = useState("");
  const [color, setColor] = useState(p.colors.length === 1 ? p.colors[0].id : "");
  const [head, setHead] = useState(p.headColors.length === 1 ? p.headColors[0].id : "");
  const [skirt, setSkirt] = useState("");
  const [qty, setQty] = useState(1);

  // reset incompatible downstream selections
  useEffect(() => { if (hookModels.length === 1) setHookModel(hookModels[0].hookModelKey!); else if (!hookModels.some((h) => h.hookModelKey === hookModel)) setHookModel(""); }, [weight]); // eslint-disable-line
  useEffect(() => { if (sizes.length === 1) setHookSize(sizes[0]); else if (!sizes.includes(hookSize as never)) setHookSize(""); }, [weight, hookModel]); // eslint-disable-line
  useEffect(() => { if (packs.length === 1) setPack(packs[0].packKey); else if (!packs.some((x) => x.packKey === pack)) setPack(""); }, [weight, hookModel, hookSize]); // eslint-disable-line

  const variant = useMemo(() => V.find((v) => v.weightKey === weight && v.hookSize === hookSize && v.packKey === pack && (!hookModels.length || v.hookModelKey === hookModel)), [V, weight, hookSize, pack, hookModel, hookModels.length]);
  const needsColor = p.family === "swing" && p.colors.length > 0;
  const needsSwim = p.family === "swim";
  const complete = !!variant && variant.inStock && (!needsColor || color) && (!needsSwim || (head && skirt));
  const colorObj = p.colors.find((c) => c.id === color), headObj = p.headColors.find((c) => c.id === head), skirtObj = p.skirtOptions.find((s) => s.id === skirt);

  useEffect(() => { const hex = (colorObj ?? headObj)?.swatch; if (hex) onColor?.(hex); }, [colorObj, headObj, onColor]);

  if (!V.length) return <div className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-muted">Pricing and options for this product are being finalized.</div>;

  function addToCart(buyNow = false) {
    if (!variant || !complete) return;
    add({
      productId: p.id, variantId: variant.id, slug: p.slug, name: p.name, image: p.image, family: p.family, quantity: qty, unitCents: variant.priceCents,
      config: {
        weightLabel: variant.weightLabel, hookModel: variant.hookModelName, hookSize: variant.hookSize, packLabel: variant.packLabel, packCount: variant.packCount,
        colorId: colorObj?.id, colorName: colorObj?.name, headColorId: headObj?.id, headColorName: headObj?.name, skirtId: skirtObj?.id, skirtName: skirtObj?.name,
      },
    });
    if (buyNow) { setOpen(false); router.push("/checkout"); }
  }

  return (
    <div className="space-y-6">
      <Step title="Weight">{weights.map((w) => <Opt key={w.weightKey} on={weight === w.weightKey} onClick={() => setWeight(w.weightKey)}>{w.weightLabel}</Opt>)}</Step>
      {hookModels.length > 0 && <Step title="Hook Model" disabled={!weight}>{hookModels.map((h) => <Opt key={h.hookModelKey} on={hookModel === h.hookModelKey} onClick={() => setHookModel(h.hookModelKey!)}>{h.hookModelName}</Opt>)}</Step>}
      <Step title="Hook Size" disabled={!weight || (hookModels.length > 0 && !hookModel)}>
        {HOOK_SIZES.map((s) => {
          const ok = sizes.includes(s); const v = V.find((x) => x.weightKey === weight && x.hookSize === s && (!hookModels.length || x.hookModelKey === hookModel));
          return <Opt key={s} on={hookSize === s} disabled={!ok || !v?.inStock} onClick={() => setHookSize(s)} hidden={!ok}>{s}</Opt>;
        })}
      </Step>
      {needsColor && (
        <Step title={`Paint Color${colorObj ? `: ${colorObj.name}` : ""}`}>
          {p.colors.map((c) => <Swatch key={c.id} name={c.name} hex={c.swatch} on={color === c.id} onClick={() => setColor(c.id)} />)}
        </Step>
      )}
      {needsSwim && (
        <>
          <Step title={`Head Color${headObj ? `: ${headObj.name}` : ""}`}>{p.headColors.map((c) => <Swatch key={c.id} name={c.name} hex={c.swatch} on={head === c.id} onClick={() => setHead(c.id)} />)}</Step>
          <Step title={`Skirt${skirtObj ? `: ${skirtObj.name}` : ""}`}>{p.skirtOptions.map((s) => <Opt key={s.id} on={skirt === s.id} disabled={!s.inStock} onClick={() => setSkirt(s.id)}>{s.name}{!s.inStock && " (out)"}</Opt>)}</Step>
        </>
      )}
      {packs.length > 1 && <Step title="Pack">{packs.map((x) => <Opt key={x.packKey} on={pack === x.packKey} onClick={() => setPack(x.packKey)}>{x.packLabel}</Opt>)}</Step>}

      <div className="rounded-lg border border-line bg-off p-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <AnimatePresence mode="popLayout">
              <motion.p key={variant?.priceCents ?? "x"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl font-extrabold text-deep">
                {variant ? formatCents(variant.priceCents * qty) : p.startingPriceCents != null ? <><span className="mr-1 text-base text-muted">from</span>{formatCents(p.startingPriceCents)}</> : "—"}
              </motion.p>
            </AnimatePresence>
            {variant && <p className="text-sm text-muted">{formatCents(variant.priceCents)} per {variant.packCount > 1 ? `${variant.packCount}-pack` : "jig"} · {variant.inStock ? <span className="font-semibold text-emerald-700">In stock</span> : <span className="font-semibold">Out of stock</span>}</p>}
          </div>
          <Qty value={qty} onChange={setQty} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <button disabled={!complete} onClick={() => addToCart()} className="btn-primary"><ShoppingCart className="h-5 w-5" />Add to Cart</button>
          <button disabled={!complete} onClick={() => addToCart(true)} className="btn-dark"><Zap className="h-5 w-5" />Buy Now</button>
        </div>
        {!complete && <p className="mt-2 text-center text-xs text-muted">Select all options to continue.</p>}
      </div>
    </div>
  );
}

function Step({ title, children, disabled }: { title: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled} className={disabled ? "opacity-40" : ""}>
      <legend className="mb-2 font-display text-lg font-bold uppercase tracking-wide">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}
export function Opt({ on, onClick, children, disabled, hidden }: { on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean; hidden?: boolean }) {
  if (hidden) return null;
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={`relative min-h-11 min-w-14 rounded-md border-2 px-3.5 font-display text-lg font-semibold transition-all disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${on ? "border-glow bg-glow/10 text-deep shadow-[0_0_0_3px_rgba(168,85,247,.2)]" : "border-line bg-white hover:border-glow/60"}`}>
      {children}
    </button>
  );
}
export function Swatch({ name, hex, on, onClick }: { name: string; hex: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={name} title={name}
      className={`group flex flex-col items-center gap-1 rounded-md p-1 ${on ? "" : ""}`}>
      <span className={`relative grid h-12 w-12 place-items-center rounded-full border-2 transition-all ${on ? "border-glow shadow-[0_0_0_4px_rgba(168,85,247,.3)]" : "border-zinc-300 group-hover:border-glow/60"}`} style={{ background: hex }}>
        {on && <Check className={`h-5 w-5 ${parseInt(hex.slice(1), 16) > 0xbbbbbb ? "text-black" : "text-white"}`} />}
      </span>
      <span className="max-w-16 text-center text-[11px] leading-tight text-zinc-600">{name}</span>
    </button>
  );
}
