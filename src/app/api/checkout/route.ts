import crypto from "crypto";
import { checkoutSchema } from "@/lib/validation/schemas";
import { quoteCart } from "@/services/quote";
import { ok, fail, handleError, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { Order } from "@/models";
import { reserveInventory, expireStaleOrders, releaseInventory } from "@/lib/inventory";
import { newOrderNumber, hashToken, consumeDiscount, publicOrder } from "@/services/orders";
import { activeProvider, createStripeSession } from "@/lib/payments";
import { sendOrderEmails } from "@/services/order-emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await rateLimit(`checkout:${clientIp(req)}`, 10, 600);
    const input = checkoutSchema.parse(await req.json());
    await expireStaleOrders();

    const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey }).lean();
    if (existing) return fail("This order was already submitted. Check your email or Track Order.", 409);

    const q = await quoteCart(input);
    if (!q.checkoutEnabled) return fail("Online checkout isn't open yet. Please contact us to order.", 403);
    if (q.problems.length || !q.lines.length) return fail("Some items need attention.", 409, { problems: q.problems });
    if (input.discountCode && q.discountError) return fail(q.discountError, 409);
    if (!q.shippingConfigured) return fail("Shipping isn't configured yet. Please contact us to order.", 403);

    const token = crypto.randomBytes(24).toString("base64url");
    const provider = activeProvider();
    let order;
    for (let i = 0; i < 3 && !order; i++) {
      try {
        order = await Order.create({
          orderNumber: newOrderNumber(), accessTokenHash: hashToken(token), idempotencyKey: input.idempotencyKey,
          paymentProvider: provider, customer: input.customer, shippingAddress: input.shippingAddress,
          billingAddress: input.billingSame ? input.shippingAddress : input.billingAddress,
          shippingMethod: q.shippingMethod, notes: input.notes,
          items: q.lines.map((l) => ({
            product: l.productId, variant: l.variantId, name: l.name, slug: l.slug, image: l.image, family: l.family,
            config: l.config, quantity: l.quantity, unitCents: l.unitCents, totalCents: l.totalCents,
            privateColorSku: l.privateColorSku, productionSku: l.productionSku,
          })),
          discountCode: q.discountCode, subtotalCents: q.subtotalCents, discountCents: q.discountCents,
          shippingCents: q.shippingCents, taxCents: q.taxCents, totalCents: q.totalCents,
          reservationExpiresAt: new Date(Date.now() + 35 * 60 * 1000),
        });
      } catch (e: unknown) {
        if ((e as { code?: number }).code !== 11000 || String((e as Error).message).includes("idempotencyKey")) throw e;
      }
    }
    if (!order) return fail("Could not create order. Please retry.", 500);

    const reserved = await reserveInventory(order.items.map((i: { variant?: unknown; quantity?: number | null; config?: { skirtId?: string | null } | null }) => ({ variant: i.variant, quantity: i.quantity ?? 0, config: { skirtId: i.config?.skirtId ?? undefined } })));
    if (!reserved) {
      await Order.deleteOne({ _id: order._id });
      return fail("Some items just sold out. Please review your cart.", 409);
    }
    await Order.updateOne({ _id: order._id }, { inventoryReserved: true });

    const base = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const confirmUrl = `${base}/order-confirmation/${order.orderNumber}?t=${token}`;

    if (provider === "stripe") {
      try {
        const s = await createStripeSession(order, confirmUrl, `${base}/checkout?cancelled=1`);
        await Order.updateOne({ _id: order._id }, { paymentSessionId: s.id });
        return ok({ redirectUrl: s.url });
      } catch (e) {
        await releaseInventory(order._id);
        await Order.updateOne({ _id: order._id }, { status: "cancelled", paymentStatus: "failed" });
        throw e;
      }
    }

    // Manual / offline payment: order stays Pending Payment; admin confirms payment.
    await consumeDiscount(q.discountCode);
    const emailStatus = await sendOrderEmails(publicOrder(order.toObject()), "received");
    await Order.updateOne({ _id: order._id }, { emailStatus, reservationExpiresAt: new Date(Date.now() + 7 * 864e5) });
    return ok({ redirectUrl: confirmUrl });
  } catch (e) { return handleError(e); }
}
