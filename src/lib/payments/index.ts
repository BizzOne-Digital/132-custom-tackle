import "server-only";
import Stripe from "stripe";

export type PaymentProvider = "stripe" | "manual";

export function activeProvider(): PaymentProvider {
  return process.env.STRIPE_SECRET_KEY ? "stripe" : "manual";
}

let _stripe: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe not configured");
  if (process.env.STRIPE_SECRET_KEY.startsWith("sk_live") && process.env.ALLOW_LIVE_PAYMENTS !== "true") {
    throw new Error("Live Stripe keys detected but ALLOW_LIVE_PAYMENTS is not 'true'. Live payments require client approval.");
  }
  return (_stripe ??= new Stripe(process.env.STRIPE_SECRET_KEY));
}

type OrderLike = {
  _id: unknown; orderNumber: string; customer: { email?: string | null };
  items: { name?: string | null; quantity?: number | null; unitCents?: number | null; config?: Record<string, unknown> | null }[];
  shippingCents?: number | null; taxCents?: number | null; discountCents?: number | null; totalCents?: number | null;
};

/** Single line item at the server-computed total avoids any client-side price drift. */
export async function createStripeSession(order: OrderLike, confirmUrl: string, cancelUrl: string) {
  const s = await stripe().checkout.sessions.create({
    mode: "payment",
    customer_email: order.customer.email ?? undefined,
    client_reference_id: String(order._id),
    metadata: { orderId: String(order._id), orderNumber: order.orderNumber },
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: order.totalCents ?? 0,
        product_data: {
          name: `132 Custom Tackle Order ${order.orderNumber}`,
          description: order.items.map((i) => `${i.quantity}× ${i.name}`).join(", ").slice(0, 480),
        },
      },
    }],
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    success_url: confirmUrl,
    cancel_url: cancelUrl,
  }, { idempotencyKey: `order-${order._id}` });
  return { id: s.id, url: s.url! };
}
