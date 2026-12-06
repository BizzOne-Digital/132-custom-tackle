import { connectDB } from "@/lib/db/connect";
import { Order } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { expireStaleOrders } from "@/lib/inventory";
import { ok, handleError } from "@/lib/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await requireAdminApi(req); await connectDB(); await expireStaleOrders();
    const u = new URL(req.url); const status = u.searchParams.get("status"); const q = u.searchParams.get("q")?.trim();
    const page = Math.max(1, Number(u.searchParams.get("page") || 1));
    const f: Record<string, unknown> = {};
    if (status) f.status = status;
    if (q) f.$or = [{ orderNumber: { $regex: q.replace(/[^\w-]/g, ""), $options: "i" } }, { "customer.email": { $regex: q.replace(/[^\w@.+-]/g, ""), $options: "i" } }];
    const [items, total] = await Promise.all([
      Order.find(f).select("orderNumber status paymentStatus customer totalCents createdAt items.quantity").sort({ createdAt: -1 }).skip((page - 1) * 25).limit(25).lean(),
      Order.countDocuments(f),
    ]);
    return ok({ items, total, pages: Math.ceil(total / 25) });
  } catch (e) { return handleError(e); }
}
