import { z } from "zod";
import crypto from "crypto";
import { connectDB } from "@/lib/db/connect";
import { Order } from "@/models";
import { ok, fail, handleError, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { publicOrder } from "@/services/orders";

export const runtime = "nodejs";

/** Track order: requires order number AND matching email (rate limited). */
export async function POST(req: Request) {
  try {
    await rateLimit(`lookup:${clientIp(req)}`, 10, 600);
    const { orderNumber, email } = z.object({ orderNumber: z.string().trim().max(40), email: z.string().email() }).parse(await req.json());
    await connectDB();
    const o = await Order.findOne({ orderNumber: orderNumber.toUpperCase() }).lean();
    const match = o?.customer?.email && crypto.timingSafeEqual(
      Buffer.from(crypto.createHash("sha256").update(o.customer.email.toLowerCase()).digest()),
      Buffer.from(crypto.createHash("sha256").update(email.toLowerCase()).digest()));
    if (!o || !match) return fail("We couldn't find an order with those details.", 404);
    return ok({ order: publicOrder(o) });
  } catch (e) { return handleError(e); }
}
