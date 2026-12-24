import "server-only";
import { unstable_cache } from "next/cache";
import { Types } from "mongoose";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { Product, ProductVariant, PaintColor, SkirtPattern, JigWeight, HookModel, PackOption, Category, FitIndexEntry, HookCompatibilityRule } from "@/models";
import type { ProductCard, ProductDetail, PublicColor, PublicVariant } from "@/types/catalog";
import { HOOK_SIZES, LOCKED_HOOK_SIZES } from "@/lib/constants";

/* eslint-disable @typescript-eslint/no-explicit-any */
const PUBLIC_COLOR = "name slug swatch finishImage"; // explicit projection — private fields never selected

const toColor = (c: any): PublicColor => ({ id: String(c._id), name: c.name, slug: c.slug, swatch: c.swatch, finishImage: c.finishImage || undefined });

async function lookups() {
  const [weights, hooks, packs, cats, rules] = await Promise.all([
    JigWeight.find({ active: true }).sort({ sortOrder: 1 }).lean(),
    HookModel.find({ active: true }).sort({ sortOrder: 1, name: 1 }).select("key name descriptor description image sizes").lean(),
    PackOption.find({ active: true }).lean(),
    Category.find({ published: true }).lean(),
    HookCompatibilityRule.find().lean(),
  ]);
  return {
    weights: new Map(weights.map((w) => [w.key, w])),
    weightOrder: weights.map((w) => w.key),
    hooks: new Map(hooks.map((h) => [h.key, h])),
    packs: new Map(packs.map((p) => [p.key, p])),
    cats: new Map(cats.map((c) => [String(c._id), c])),
    compat: new Map(rules.map((r) => [r.weightKey, new Set(r.sizes)])),
  };
}
type L = Awaited<ReturnType<typeof lookups>>;

/** Variant is sellable only if approved, active, and (for swing jigs) passes compatibility + hook-model approval + lock. */
function sellable(v: any, family: string, L: L) {
  if (!v.approved || !v.active) return false;
  if (!L.weights.has(v.weightKey) || !L.packs.has(v.packKey)) return false;
  if (family === "swing") {
    const hm: any = L.hooks.get(v.hookModelKey);
    if (!hm) return false;
    if (!L.compat.get(v.weightKey)?.has(v.hookSize)) return false;
    if (!hm.sizes?.some((s: any) => s.size === v.hookSize && s.enabled)) return false;
    if (LOCKED_HOOK_SIZES.includes(v.hookSize) && !hm.sizes?.some((s: any) => s.size === v.hookSize && s.enabled)) return false;
  }
  return true;
}

function toVariant(v: any, L: L): PublicVariant {
  const w: any = L.weights.get(v.weightKey), p: any = L.packs.get(v.packKey), h: any = L.hooks.get(v.hookModelKey);
  return {
    id: String(v._id), weightKey: v.weightKey, weightLabel: w?.label ?? v.weightKey,
    hookModelKey: v.hookModelKey || undefined, hookModelName: h ? `${h.name}${h.descriptor ? ` (${h.descriptor})` : ""}` : undefined,
    hookSize: v.hookSize, packKey: v.packKey, packLabel: p?.label ?? v.packKey, packCount: p?.count ?? 1,
    priceCents: v.priceCents, inStock: v.stock > 0,
  };
}

function buildCard(p: any, variants: PublicVariant[], L: L): ProductCard {
  const prices = variants.map((v) => v.priceCents);
  const uniq = <T,>(a: T[]) => [...new Set(a)];
  const cat: any = p.category ? L.cats.get(String(p.category)) : undefined;
  return {
    id: String(p._id), slug: p.slug, name: p.name, family: p.family, categorySlug: cat?.slug,
    image: p.images?.[0], startingPriceCents: p.priceApproved && prices.length ? Math.min(...prices) : null,
    inStock: variants.some((v) => v.inStock),
    colors: (p.colors || []).map(toColor),
    weights: L.weightOrder.filter((k) => variants.some((v) => v.weightKey === k)).map((k) => (L.weights.get(k) as any).label),
    hookModels: uniq(variants.map((v) => v.hookModelName).filter(Boolean) as string[]),
    hookSizes: HOOK_SIZES.filter((s) => variants.some((v) => v.hookSize === s)),
    packCounts: uniq(variants.map((v) => v.packCount)).sort((a, b) => a - b),
    packLabel: variants.length && variants.every((v) => v.packKey === variants[0].packKey) ? variants[0].packLabel : undefined,
    collections: p.collections || [], featured: !!p.featured, customBuildable: !!p.customBuildable,
    singleVariantId: variants.length === 1 && (p.colors || []).length <= 1 && !(p.skirts || []).length ? variants[0].id : undefined,
    createdAt: new Date(p.createdAt).toISOString(),
    skirts: (p.skirts || []).filter((s: any) => s.active).map((s: any) => s.name),
  };
}

async function loadCatalogUncached(): Promise<ProductCard[]> {
  if (!isDbConfigured()) return [];
  await connectDB();
  const L = await lookups();
  const products = await Product.find({ published: true, archived: false })
    .select("-seoTitle -seoDescription")
    .populate({ path: "colors", select: PUBLIC_COLOR, match: { active: true } })
    .populate({ path: "skirts", select: "name active" })
    .sort({ sortOrder: 1, createdAt: -1 }).lean();
  const variants = await ProductVariant.find({ product: { $in: products.map((p) => p._id) } }).lean();
  return products.map((p) => {
    const vs = variants.filter((v) => String(v.product) === String(p._id) && sellable(v, p.family, L)).map((v) => toVariant(v, L));
    return buildCard(p, vs, L);
  }).filter((c) => c.weights.length > 0);
}

const cachedCatalog = unstable_cache(loadCatalogUncached, ["catalog"], { tags: ["catalog"], revalidate: 600 });
/** Fallbacks (no DB / DB error) are returned outside the cache so they are never persisted. */
export async function getCatalog(): Promise<ProductCard[]> {
  if (!isDbConfigured()) return [];
  try { return await cachedCatalog(); } catch (e) { console.error(e); return []; }
}

const cachedProduct = (slug: string) => unstable_cache(async (): Promise<ProductDetail | null> => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const L = await lookups();
    const p: any = await Product.findOne({ slug, published: true, archived: false })
      .populate({ path: "colors", select: PUBLIC_COLOR, match: { active: true } })
      .populate({ path: "headColors", select: PUBLIC_COLOR, match: { active: true } })
      .populate({ path: "skirts", select: "name image stock active", match: { active: true } }).lean();
    if (!p) return null;
    const raw = await ProductVariant.find({ product: p._id }).lean();
    const variants = raw.filter((v) => sellable(v, p.family, L)).map((v) => toVariant(v, L));
    const fits = await FitIndexEntry.find({ status: "approved", published: true, compatibleProducts: p._id })
      .select("baitMaker baitModel baitLength hookSize").limit(12).lean();
    return {
      ...buildCard(p, variants, L),
      shortDescription: p.shortDescription, description: p.description, specs: p.specs || [], images: p.images || [],
      variants: p.priceApproved ? variants : [],
      headColors: (p.headColors || []).map(toColor),
      skirtOptions: (p.skirts || []).map((s: any) => ({ id: String(s._id), name: s.name, image: s.image, inStock: s.stock > 0 })),
      seoTitle: p.seoTitle, seoDescription: p.seoDescription,
      fits: fits.map((f: any) => ({ id: String(f._id), baitMaker: f.baitMaker, baitModel: f.baitModel, baitLength: f.baitLength, hookSize: f.hookSize })),
    };
  } catch (e) { console.error(e); throw e; }
}, ["product", slug], { tags: ["catalog", `product:${slug}`], revalidate: 600 })();

/** Data for the Build Your Jig configurator: only approved, compatible, in-stock combos. */
const cachedBuilder = unstable_cache(async () => {
  if (!isDbConfigured()) return null;
  try {
    await connectDB();
    const L = await lookups();
    const product: any = await Product.findOne({ family: "swing", customBuildable: true, published: true, priceApproved: true, archived: false })
      .populate({ path: "colors", select: PUBLIC_COLOR, match: { active: true } }).lean();
    if (!product) return null;
    const raw = await ProductVariant.find({ product: product._id }).lean();
    const variants = raw.filter((v) => sellable(v, "swing", L)).map((v) => toVariant(v, L));
    const hookModels = [...L.hooks.values()].map((h: any) => ({
      key: h.key, name: h.name, descriptor: h.descriptor, description: h.description, image: h.image,
    })).filter((h) => variants.some((v) => v.hookModelKey === h.key));
    return {
      product: { id: String(product._id), slug: product.slug, name: product.name, image: product.images?.[0], images: product.images || [] },
      weights: L.weightOrder.map((k) => L.weights.get(k) as any).map((w) => ({ key: w.key, label: w.label })),
      hookModels,
      compat: Object.fromEntries([...L.compat.entries()].map(([k, s]) => [k, [...s]])),
      colors: (product.colors || []).map(toColor) as PublicColor[],
      variants,
    };
  } catch (e) { console.error(e); throw e; }
}, ["builder"], { tags: ["catalog", "builder"], revalidate: 600 });

export function isObjectId(id: string) { return Types.ObjectId.isValid(id); }

export async function getProductBySlug(slug: string) {
  if (!isDbConfigured()) return null;
  try { return await cachedProduct(slug); } catch { return null; }
}
export async function getBuilderData() {
  if (!isDbConfigured()) return null;
  try { return await cachedBuilder(); } catch { return null; }
}
