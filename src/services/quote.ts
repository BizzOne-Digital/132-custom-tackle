import "server-only";
import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { Product, ProductVariant, PaintColor, SkirtPattern, JigWeight, HookModel, PackOption, HookCompatibilityRule, DiscountCode } from "@/models";
import { quoteSchema } from "@/lib/validation/schemas";
import { getSettingsUncached } from "@/lib/settings";
import { HttpError } from "@/lib/http";
/* eslint-disable @typescript-eslint/no-explicit-any */

export type QuoteLine = {
  productId: string; variantId: string; name: string; slug: string; image?: string; family: string;
  quantity: number; unitCents: number; totalCents: number;
  config: Record<string, any>;
  /** server-only */ privateColorSku?: string; productionSku?: string; skirtId?: string;
  problem?: string;
};

/** Authoritative pricing + availability. The client price is never trusted. */
export async function quoteCart(input: z.infer<typeof quoteSchema>) {
  await connectDB();
  const settings = await getSettingsUncached();
  const lines: QuoteLine[] = [];
  const problems: string[] = [];

  const [weights, hooks, packs, rules] = await Promise.all([
    JigWeight.find({ active: true }).lean(), HookModel.find({ active: true }).lean(),
    PackOption.find({ active: true }).lean(), HookCompatibilityRule.find().lean(),
  ]);
  const W = new Map(weights.map((w) => [w.key, w])), H = new Map(hooks.map((h) => [h.key, h]));
  const P = new Map(packs.map((p) => [p.key, p])), C = new Map(rules.map((r) => [r.weightKey, r.sizes]));

  // aggregate stock demand per variant / skirt across lines
  const demand = new Map<string, number>();

  for (const it of input.items) {
    const product: any = await Product.findOne({ _id: it.productId, published: true, archived: false, priceApproved: true }).lean();
    const variant: any = await ProductVariant.findOne({ _id: it.variantId, product: it.productId, approved: true, active: true })
      .select("+productionSku").lean();
    if (!product || !variant) { problems.push("An item in your cart is no longer available."); continue; }
    const w: any = W.get(variant.weightKey), pk: any = P.get(variant.packKey);
    if (!w || !pk) { problems.push(`${product.name}: option no longer available.`); continue; }

    const config: Record<string, any> = { weightKey: w.key, weightLabel: w.label, hookSize: variant.hookSize, packKey: pk.key, packLabel: pk.label, packCount: pk.count };
    let privateColorSku: string | undefined;

    if (product.family === "swing") {
      const hm: any = H.get(variant.hookModelKey);
      const compatible = (C.get(variant.weightKey) || []).includes(variant.hookSize);
      const enabled = hm?.sizes?.some((s: any) => s.size === variant.hookSize && s.enabled);
      if (!hm || !compatible || !enabled) { problems.push(`${product.name}: that hook combination isn't available.`); continue; }
      config.hookModel = `${hm.name}${hm.descriptor ? ` (${hm.descriptor})` : ""}`;
      if (!it.colorId || !product.colors.map(String).includes(it.colorId)) { problems.push(`${product.name}: choose an available color.`); continue; }
      const color: any = await PaintColor.findOne({ _id: it.colorId, active: true }).select("+privateSku name").lean();
      if (!color) { problems.push(`${product.name}: that color is unavailable.`); continue; }
      config.colorId = String(color._id); config.colorName = color.name; privateColorSku = color.privateSku;
    }

    if (product.family === "swim") {
      if (!it.headColorId || !product.headColors.map(String).includes(it.headColorId)) { problems.push(`${product.name}: choose a head color.`); continue; }
      if (!it.skirtId || !product.skirts.map(String).includes(it.skirtId)) { problems.push(`${product.name}: choose a skirt.`); continue; }
      const [head, skirt]: any[] = await Promise.all([
        PaintColor.findOne({ _id: it.headColorId, active: true }).select("+privateSku name").lean(),
        SkirtPattern.findOne({ _id: it.skirtId, active: true }).lean(),
      ]);
      if (!head || !skirt) { problems.push(`${product.name}: selected option unavailable.`); continue; }
      config.headColorId = String(head._id); config.headColorName = head.name; privateColorSku = head.privateSku;
      config.skirtId = String(skirt._id); config.skirtName = skirt.name;
      const sk = `skirt:${skirt._id}`; demand.set(sk, (demand.get(sk) || 0) + it.quantity);
      if ((demand.get(sk) || 0) > skirt.stock) { problems.push(`${product.name}: only ${skirt.stock} of the ${skirt.name} skirt left.`); continue; }
    }

    const vk = `variant:${variant._id}`; demand.set(vk, (demand.get(vk) || 0) + it.quantity);
    if ((demand.get(vk) || 0) > variant.stock) { problems.push(`${product.name} (${w.label}): only ${variant.stock} in stock.`); continue; }

    lines.push({
      productId: String(product._id), variantId: String(variant._id), name: product.name, slug: product.slug,
      image: product.images?.[0], family: product.family, quantity: it.quantity,
      unitCents: variant.priceCents, totalCents: variant.priceCents * it.quantity, config,
      privateColorSku, productionSku: variant.productionSku, skirtId: config.skirtId,
    });
  }

  const subtotalCents = lines.reduce((a, l) => a + l.totalCents, 0);

  // discount
  let discountCents = 0, discountCode: string | undefined, discountError: string | undefined;
  if (input.discountCode) {
    const now = new Date();
    const d: any = await DiscountCode.findOne({ code: input.discountCode.toUpperCase().trim(), active: true }).lean();
    if (!d || (d.startsAt && d.startsAt > now) || (d.endsAt && d.endsAt < now) || (d.usageLimit && d.usedCount >= d.usageLimit)) {
      discountError = "That code isn't valid.";
    } else {
      const eligible = lines.filter((l) =>
        (!d.productIds?.length || d.productIds.map(String).includes(l.productId)) &&
        (!d.families?.length || d.families.includes(l.family)));
      const base = eligible.reduce((a, l) => a + l.totalCents, 0);
      if (subtotalCents < (d.minSubtotalCents || 0)) discountError = `Minimum order of $${(d.minSubtotalCents / 100).toFixed(2)} required.`;
      else if (!base) discountError = "That code doesn't apply to these items.";
      else {
        discountCents = d.type === "percent" ? Math.round((base * Math.min(100, d.value)) / 100) : Math.min(base, d.value);
        discountCode = d.code;
      }
    }
  }

  // shipping & tax — admin configured; nothing invented
  const methods = (settings.shipping.methods || []).filter((m) => m.active);
  const method = methods.find((m) => m.key === input.shippingKey) || methods[0];
  const shippingCents = method ? method.rateCents : 0;
  const taxable = Math.max(0, subtotalCents - discountCents);
  const taxCents = settings.tax.enabled ? Math.round((taxable * settings.tax.ratePercent) / 100) : 0;
  const totalCents = taxable + shippingCents + taxCents;

  return {
    lines, problems, subtotalCents, discountCents, discountCode, discountError,
    shippingMethods: methods.map((m) => ({ key: m.key, label: m.label, rateCents: m.rateCents })),
    shippingMethod: method ? { key: method.key, label: method.label } : undefined,
    shippingConfigured: methods.length > 0, shippingCents, taxCents, totalCents,
    checkoutEnabled: settings.checkoutEnabled,
  };
}

/** Strip server-only fields before returning a quote to the browser. */
export function publicQuote(q: Awaited<ReturnType<typeof quoteCart>>) {
  return { ...q, lines: q.lines.map(({ privateColorSku: _a, productionSku: _b, ...l }) => l) };
}
export { HttpError };
