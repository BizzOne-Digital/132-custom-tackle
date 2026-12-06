"use client";
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Check, Lock, RotateCcw, ShoppingCart, Info } from "lucide-react";
import type { PublicColor, PublicVariant } from "@/types/catalog";
import { availableSizes } from "@/lib/compat";
import { HOOK_SIZES, LOCKED_HOOK_SIZES } from "@/lib/constants";
import { formatCents } from "@/lib/pricing/money";
import { JigArt } from "@/components/shared/JigArt";
import { useCart } from "@/components/cart/CartProvider";
import { Qty } from "@/components/cart/CartDrawer";

export type BuilderData = {
  product: { id: string; slug: string; name: string; image?: string; images: string[] };
  weights: { key: string; label: string }[];
  hookModels: { key: string; name: string; descriptor?: string; description?: string; image?: string }[];
  compat: Record<string, string[]>;
  colors: PublicColor[];
  variants: PublicVariant[];
};

export function JigBuilder({ data }: { data: BuilderData }) {
  const { add } = useCart();
  const [weight, setWeight] = useState("");
  const [hook, setHook] = useState("");
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [pack, setPack] = useState("");
  const [qty, setQty] = useState(1);

  const V = data.variants;
  const bv = useMemo(() => V.map((v) => ({ ...v, hookModelKey: v.hookModelKey ?? "", inStock: v.inStock })), [V]);
  // model sizes = sizes that have at least one approved variant for that model (server already enforced approval)
  const modelSizes = useMemo(() => {
    const m: Record<string, string[]> = {};
    for (const v of bv) (m[v.hookModelKey] ??= []).push(v.hookSize);
    return m;
  }, [bv]);
  const unlocked = useMemo(() => [...new Set(bv.map((v) => v.hookSize))].filter((s) => LOCKED_HOOK_SIZES.includes(s)), [bv]);

  const weightAvailable = (w: string) => bv.some((v) => v.weightKey === w && v.inStock);
  const hookAvailable = (h: string) => bv.some((v) => v.weightKey === weight && v.hookModelKey === h && v.inStock);
  const sizes = weight && hook ? availableSizes({ weightKey: weight, hookModelKey: hook, compat: data.compat, modelSizes, variants: bv, unlocked }) : [];
  const compatSizes = weight ? data.compat[weight] ?? [] : [];
  const packs = bv.filter((v) => v.weightKey === weight && v.hookModelKey === hook && v.hookSize === size && v.inStock);

  // Reset incompatible selections when upstream changes
  useEffect(() => { if (hook && !hookAvailable(hook)) setHook(""); }, [weight]); // eslint-disable-line
  useEffect(() => { if (size && !sizes.includes(size as never)) setSize(""); }, [weight, hook]); // eslint-disable-line
  useEffect(() => { if (packs.length === 1) setPack(packs[0].packKey); else if (!packs.some((p) => p.packKey === pack)) setPack(""); }, [weight, hook, size]); // eslint-disable-line

  const variant = packs.find((p) => p.packKey === pack);
  const colorObj = data.colors.find((c) => c.id === color);
  const hookObj = data.hookModels.find((h) => h.key === hook);
  const weightObj = data.weights.find((w) => w.key === weight);
  const complete = !!(variant && colorObj);
  const step = !weight ? 1 : !hook ? 2 : !size ? 3 : !color ? 4 : !pack ? 5 : 6;

  const reset = () => { setWeight(""); setHook(""); setSize(""); setColor(""); setPack(""); setQty(1); };
  const addToCart = () => {
    if (!variant || !colorObj) return;
    add({
      productId: data.product.id, variantId: variant.id, slug: data.product.slug, name: `Custom ${data.product.name}`, image: data.product.image,
      family: "swing", quantity: qty, unitCents: variant.priceCents,
      config: { weightLabel: variant.weightLabel, hookModel: variant.hookModelName, hookSize: variant.hookSize, colorId: colorObj.id, colorName: colorObj.name, packLabel: variant.packLabel, packCount: variant.packCount },
    });
  };

  const summary: [string, string | undefined][] = [
    ["Weight", weightObj?.label], ["Hook Model", hookObj ? `${hookObj.name}${hookObj.descriptor ? ` (${hookObj.descriptor})` : ""}` : undefined],
    ["Hook Size", size || undefined], ["Color", colorObj?.name], ["Pack", variant?.packLabel],
  ];

  return (
    <div className="grid gap-8 pb-28 lg:grid-cols-[1.05fr_1fr] lg:pb-0">
      {/* Preview */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative isolate aspect-square overflow-hidden rounded-2xl bg-ink">
          <div className="grunge absolute inset-0 -z-10" />
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_55%,rgba(168,85,247,.35),transparent_60%)]" />
          <AnimatePresence mode="wait">
            <motion.div key={colorObj?.id ?? "none"} initial={{ opacity: 0, scale: 0.92, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.35 }} className="absolute inset-[12%]">
              {colorObj?.finishImage ? <Image src={colorObj.finishImage} alt={`${colorObj.name} finish`} fill sizes="600px" className="object-contain" />
                : <JigArt color={colorObj?.swatch ?? "#3f3f46"} className="h-full w-full drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]" title={`Preview illustration${colorObj ? ` in ${colorObj.name}` : ""}`} />}
            </motion.div>
          </AnimatePresence>
          {weightObj && <span className="absolute left-4 top-4 rounded bg-glow px-3 py-1 font-display text-lg font-bold text-white">{weightObj.label}</span>}
          {size && <span className="absolute right-4 top-4 rounded border border-glow bg-black/60 px-3 py-1 font-display text-lg font-bold text-white">{hookObj?.name} · {size}</span>}
          <p className="absolute inset-x-0 bottom-3 text-center text-xs text-zinc-400"><Info className="mr-1 inline h-3.5 w-3.5" />Illustrative preview — finished jigs may vary.</p>
        </div>
        <div className="mt-4 hidden rounded-xl border border-line p-5 lg:block">
          <div className="flex items-center justify-between"><h3 className="h-display text-2xl">Your Build</h3><button onClick={reset} className="flex items-center gap-1 text-sm text-muted hover:text-deep"><RotateCcw className="h-4 w-4" />Reset</button></div>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">{summary.map(([k, v]) => <div key={k} className="flex justify-between gap-2 border-b border-line py-1.5"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v ?? "—"}</dd></div>)}</dl>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        <BStep n={1} title="Select Weight" active={step === 1} done={!!weight}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {data.weights.map((w) => <Choice key={w.key} on={weight === w.key} disabled={!weightAvailable(w.key)} onClick={() => setWeight(w.key)}>{w.label}</Choice>)}
          </div>
        </BStep>

        <BStep n={2} title="Select Hook Model" active={step === 2} done={!!hook} locked={!weight}>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.hookModels.map((h) => {
              const ok = hookAvailable(h.key);
              return (
                <button key={h.key} type="button" disabled={!ok} aria-pressed={hook === h.key} onClick={() => setHook(h.key)}
                  className={`flex items-center gap-3 rounded-lg border-2 p-3 text-left transition-all disabled:opacity-35 ${hook === h.key ? "border-glow bg-glow/10 shadow-[0_0_0_3px_rgba(168,85,247,.2)]" : "border-line hover:border-glow/60"}`}>
                  <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-md bg-off">
                    {h.image ? <Image src={h.image} alt={h.name} fill sizes="56px" className="object-contain" /> : <svg viewBox="0 0 40 40" className="h-10 w-10" aria-hidden><path d="M12 4v20a8 8 0 0016 0v-4" fill="none" stroke="#111" strokeWidth="2.5" strokeLinecap="round" /><circle cx="12" cy="4" r="2.5" fill="none" stroke="#111" strokeWidth="2" /></svg>}
                  </span>
                  <span><span className="block font-display text-xl font-bold">{h.name} {h.descriptor && <span className="text-deep">({h.descriptor})</span>}</span>{h.description && <span className="text-xs text-muted">{h.description}</span>}{!ok && <span className="block text-xs text-muted">Not available at this weight</span>}</span>
                </button>
              );
            })}
          </div>
        </BStep>

        <BStep n={3} title="Select Hook Size" active={step === 3} done={!!size} locked={!hook}>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {HOOK_SIZES.filter((s) => compatSizes.includes(s)).map((s) => {
              const ok = sizes.includes(s as never); const locked = LOCKED_HOOK_SIZES.includes(s) && !unlocked.includes(s);
              return <Choice key={s} on={size === s} disabled={!ok} onClick={() => setSize(s)} title={locked ? "Coming soon" : !ok ? "Not currently available" : undefined}>{locked && <Lock className="h-3.5 w-3.5" />}{s}</Choice>;
            })}
          </div>
          <p className="mt-2 text-xs text-muted">Only approved, in-stock sizes for your weight and hook model can be selected.</p>
        </BStep>

        <BStep n={4} title="Choose Stock Paint Color" active={step === 4} done={!!color} locked={!size}>
          <div className="flex flex-wrap gap-3">
            {data.colors.map((c) => (
              <button key={c.id} type="button" onClick={() => setColor(c.id)} aria-pressed={color === c.id} aria-label={c.name} className="flex w-[72px] flex-col items-center gap-1.5">
                <motion.span whileTap={{ scale: 0.9 }} className={`grid h-14 w-14 place-items-center rounded-full border-2 transition-all ${color === c.id ? "border-glow shadow-[0_0_0_4px_rgba(168,85,247,.35),0_0_24px_rgba(168,85,247,.6)]" : "border-zinc-300 hover:border-glow/60"}`} style={{ background: c.swatch }}>
                  {color === c.id && <Check className={`h-6 w-6 ${parseInt(c.swatch.slice(1), 16) > 0xbbbbbb ? "text-black" : "text-white"}`} />}
                </motion.span>
                <span className="text-center text-xs font-medium leading-tight">{c.name}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">Swatches are approximate. Want something else? <a href="/custom-colors" className="font-semibold text-deep hover:underline">Request a custom color</a>.</p>
        </BStep>

        <BStep n={5} title="Pack Count" active={step === 5} done={!!pack} locked={!color}>
          <div className="flex flex-wrap gap-2">{packs.map((p) => <Choice key={p.packKey} on={pack === p.packKey} onClick={() => setPack(p.packKey)}>{p.packLabel} · {formatCents(p.priceCents)}</Choice>)}</div>
        </BStep>

        <BStep n={6} title="Quantity & Total" active={step === 6} done={complete} locked={!pack}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Qty value={qty} onChange={setQty} />
            {variant && <div className="text-right text-sm text-muted">{formatCents(variant.priceCents)} per {variant.packCount}-pack × {qty}</div>}
          </div>
          <div className="mt-4 hidden items-center justify-between rounded-lg bg-ink p-4 text-white lg:flex">
            <Price cents={variant ? variant.priceCents * qty : null} />
            <button onClick={addToCart} disabled={!complete} className="btn-primary h-14 px-8 text-xl"><ShoppingCart className="h-5 w-5" />Add to Cart</button>
          </div>
        </BStep>
      </div>

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-glow/30 bg-ink/95 p-3 text-white backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0"><Price cents={variant ? variant.priceCents * qty : null} small /><p className="truncate text-xs text-zinc-400">{summary.map(([, v]) => v).filter(Boolean).join(" · ") || "Start with a weight"}</p></div>
          <button onClick={addToCart} disabled={!complete} className="btn-primary h-12 shrink-0 px-5 text-base"><ShoppingCart className="h-4 w-4" />Add</button>
        </div>
      </div>
    </div>
  );
}

function Price({ cents, small }: { cents: number | null; small?: boolean }) {
  return (
    <AnimatePresence mode="popLayout">
      <motion.span key={cents ?? 0} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`block font-display font-extrabold ${small ? "text-2xl" : "text-4xl"}`}>
        {cents != null ? formatCents(cents) : "$—"}
      </motion.span>
    </AnimatePresence>
  );
}

function BStep({ n, title, children, active, done, locked }: { n: number; title: string; children: React.ReactNode; active: boolean; done: boolean; locked?: boolean }) {
  return (
    <section aria-labelledby={`step-${n}`} className={`rounded-xl border-2 p-5 transition-all ${active ? "border-glow shadow-[0_10px_40px_-15px_rgba(168,85,247,.6)]" : "border-line"} ${locked ? "pointer-events-none opacity-45" : ""}`}>
      <h2 id={`step-${n}`} className="mb-4 flex items-center gap-3 font-display text-2xl font-bold uppercase">
        <span className={`grid h-8 w-8 place-items-center rounded-full text-base ${done ? "bg-glow text-white" : active ? "border-2 border-glow text-deep" : "bg-zinc-200 text-zinc-500"}`}>{done ? <Check className="h-4 w-4" /> : n}</span>
        {title}
      </h2>
      <fieldset disabled={locked}>{children}</fieldset>
    </section>
  );
}

function Choice({ on, onClick, children, disabled, title }: { on: boolean; onClick: () => void; children: React.ReactNode; disabled?: boolean; title?: string }) {
  return (
    <motion.button whileTap={{ scale: 0.95 }} type="button" title={title} aria-pressed={on} disabled={disabled} onClick={onClick}
      className={`flex min-h-12 items-center justify-center gap-1 rounded-md border-2 px-3 font-display text-lg font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${on ? "border-glow bg-glow text-white shadow-[0_0_18px_rgba(168,85,247,.55)]" : "border-line bg-white hover:border-glow/60"}`}>
      {children}
    </motion.button>
  );
}
