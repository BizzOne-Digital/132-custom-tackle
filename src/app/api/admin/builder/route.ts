import { revalidateTag } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { Product, ProductVariant, HookCompatibilityRule, HookModel } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { ok, fail, handleError } from "@/lib/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Matrix view for a product: existing variants. */
export async function GET(req: Request) {
  try {
    await requireAdminApi(req); await connectDB();
    const productId = new URL(req.url).searchParams.get("product");
    const variants = productId ? await ProductVariant.find({ product: productId }).select("+productionSku").lean() : [];
    return ok({ variants });
  } catch (e) { return handleError(e); }
}

/**
 * Upsert ONLY the combinations the admin explicitly ticked. Validates each against
 * compatibility rules + hook-model approved sizes (swing). Never auto-generates every combo.
 */
export async function PUT(req: Request) {
  try {
    await requireAdminApi(req);
    const body = z.object({
      product: z.string(),
      rows: z.array(z.object({
        weightKey: z.string(), hookModelKey: z.string().optional(), hookSize: z.string(), packKey: z.string(),
        priceCents: z.number().int().min(0), stock: z.number().int().min(0), approved: z.boolean(), active: z.boolean(), productionSku: z.string().optional(),
      })).max(500),
    }).parse(await req.json());
    await connectDB();
    const product = await Product.findById(body.product).lean();
    if (!product) return fail("Product not found", 404);
    const [rules, hooks] = await Promise.all([HookCompatibilityRule.find().lean(), HookModel.find().lean()]);
    const errs: string[] = [];
    for (const r of body.rows) {
      if (product.family === "swing") {
        const okCompat = rules.find((x) => x.weightKey === r.weightKey)?.sizes.includes(r.hookSize);
        const hm = hooks.find((h) => h.key === r.hookModelKey);
        const okModel = hm?.sizes?.some((s: { size?: string | null; enabled?: boolean | null }) => s.size === r.hookSize && s.enabled);
        if (!okCompat) { errs.push(`${r.weightKey} + ${r.hookSize}: not compatible`); continue; }
        if (!okModel && r.approved) { errs.push(`${r.hookModelKey} ${r.hookSize}: size not approved for this hook model`); continue; }
      }
      const variantKey = [product.slug, r.weightKey, r.hookModelKey ?? "na", r.hookSize.replace("/", "-").replace("#", "n"), r.packKey].join("_");
      await ProductVariant.updateOne({ variantKey }, { ...r, product: product._id, variantKey }, { upsert: true, runValidators: true });
    }
    revalidateTag("catalog", "max");
    return ok({ errors: errs });
  } catch (e) { return handleError(e); }
}
