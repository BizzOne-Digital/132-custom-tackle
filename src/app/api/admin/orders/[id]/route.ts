import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { Order } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { releaseInventory } from "@/lib/inventory";
import { publicOrder, consumeDiscount } from "@/services/orders";
import { sendOrderEmails } from "@/services/order-emails";
import { ORDER_STATUSES } from "@/lib/constants";
import { ok, fail, handleError } from "@/lib/http";
import { isObjectId } from "@/services/catalog";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const statuses = ORDER_STATUSES.map(([k]) => k) as [string, ...string[]];

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireAdminApi(req);
    const { id } = await ctx.params; if (!isObjectId(id)) return fail("Not found", 404);
    const body = z.object({
      status: z.enum(statuses).optional(), markPaid: z.boolean().optional(), adminNotes: z.string().max(5000).optional(),
      tracking: z.object({ carrier: z.string().max(60), number: z.string().max(80), url: z.string().max(300).optional() }).optional(),
      notify: z.boolean().optional(),
    }).parse(await req.json());
    await connectDB();
    const before = await Order.findById(id).lean();
    if (!before) return fail("Not found", 404);
    const update: Record<string, unknown> = {};
    if (body.adminNotes !== undefined) update.adminNotes = body.adminNotes;
    if (body.tracking) update.tracking = body.tracking;
    if (body.markPaid && before.paymentStatus !== "paid") { update.paymentStatus = "paid"; update.status = "paid"; update.reservationExpiresAt = null; }
    if (body.status) update.status = body.status;
    const o = await Order.findByIdAndUpdate(id, update, { returnDocument: "after" }).lean();
    if (["cancelled", "refunded"].includes(String(update.status)) && !["cancelled", "refunded"].includes(before.status)) await releaseInventory(id);
    if (update.paymentStatus === "paid" && before.paymentProvider === "stripe") await consumeDiscount(o?.discountCode);
    let emailStatus: string | undefined;
    if (body.notify && o && update.status && update.status !== before.status) {
      emailStatus = await sendOrderEmails(publicOrder(o), update.status === "shipped" ? "shipped" : update.status === "paid" ? "paid" : "status");
    }
    return ok({ order: o, emailStatus });
  } catch (e) { return handleError(e); }
}
