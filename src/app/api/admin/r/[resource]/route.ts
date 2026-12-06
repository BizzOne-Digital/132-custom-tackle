import { connectDB } from "@/lib/db/connect";
import { requireAdminApi } from "@/lib/auth/session";
import { getResource, modelOf, sanitize, invalidate, privateSelect } from "@/lib/admin/crud";
import { ok, fail, handleError } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ resource: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    await requireAdminApi(req);
    const r = getResource((await ctx.params).resource);
    await connectDB();
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim();
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const limit = Math.min(200, Number(url.searchParams.get("limit") || 25));
    const filter: Record<string, unknown> = { ...(r.filter ?? {}) };
    if (q && r.search?.length) filter.$or = r.search.map((f) => ({ [f]: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }));
    for (const [k, v] of url.searchParams) if (k.startsWith("f.")) filter[k.slice(2)] = v === "true" ? true : v === "false" ? false : v;
    const M = modelOf(r);
    const [items, total] = await Promise.all([
      M.find(filter).select(privateSelect(r)).sort(r.sort ?? { createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      M.countDocuments(filter),
    ]);
    return ok({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (e) { return handleError(e); }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    await requireAdminApi(req);
    const r = getResource((await ctx.params).resource);
    if (r.noCreate) return fail("Not allowed", 405);
    await connectDB();
    const doc = await modelOf(r).create(sanitize(r, await req.json()));
    invalidate(r);
    return ok({ item: doc.toObject() }, 201);
  } catch (e: unknown) {
    if ((e as { code?: number }).code === 11000) return fail("A record with that unique value already exists.", 409);
    return handleError(e);
  }
}
