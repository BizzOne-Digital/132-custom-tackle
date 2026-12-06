import { connectDB } from "@/lib/db/connect";
import { requireAdminApi } from "@/lib/auth/session";
import { getResource, modelOf, sanitize, invalidate, privateSelect, cleanupImages, imageUrls } from "@/lib/admin/crud";
import { ok, fail, handleError } from "@/lib/http";
import { isObjectId } from "@/services/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    await requireAdminApi(req);
    const { resource, id } = await ctx.params;
    if (!isObjectId(id)) return fail("Not found", 404);
    const r = getResource(resource); await connectDB();
    const item = await modelOf(r).findById(id).select(privateSelect(r)).lean();
    return item ? ok({ item }) : fail("Not found", 404);
  } catch (e) { return handleError(e); }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    await requireAdminApi(req);
    const { resource, id } = await ctx.params;
    if (!isObjectId(id)) return fail("Not found", 404);
    const r = getResource(resource); await connectDB();
    const M = modelOf(r);
    const before = await M.findById(id).lean<Record<string, unknown>>();
    if (!before) return fail("Not found", 404);
    const update = sanitize(r, await req.json(), true);
    // Fit Index guard: demo records can never be published
    if (r.key === "fit-index" && (update.demo ?? before.demo) && update.published) return fail("Demo records cannot be published.", 422);
    if (r.key === "fit-index" && update.published && (update.status ?? before.status) !== "approved") return fail("Approve the entry before publishing.", 422);
    const item = await M.findByIdAndUpdate(id, update, { returnDocument: "after", runValidators: true }).select(privateSelect(r)).lean<Record<string, unknown>>();
    await cleanupImages(imageUrls(r, before), imageUrls(r, item));
    invalidate(r);
    return ok({ item });
  } catch (e: unknown) {
    if ((e as { code?: number }).code === 11000) return fail("A record with that unique value already exists.", 409);
    return handleError(e);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    await requireAdminApi(req);
    const { resource, id } = await ctx.params;
    if (!isObjectId(id)) return fail("Not found", 404);
    const r = getResource(resource); await connectDB();
    const M = modelOf(r);
    // Products are archived (order history references them), not hard-deleted
    if (r.key === "products") { await M.updateOne({ _id: id }, { archived: true, published: false }); invalidate(r); return ok({ archived: true }); }
    const before = await M.findByIdAndDelete(id).lean<Record<string, unknown>>();
    if (before) await cleanupImages(imageUrls(r, before), []);
    invalidate(r);
    return ok();
  } catch (e) { return handleError(e); }
}
