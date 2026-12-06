import type Stripe from "stripe";
import { stripe } from "@/lib/payments";
import { connectDB } from "@/lib/db/connect";
import { Order, PaymentEvent } from "@/models";
import { releaseInventory } from "@/lib/inventory";
import { consumeDiscount, publicOrder } from "@/services/orders";
import { sendOrderEmails } from "@/services/order-emails";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return new Response("Not configured", { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  await connectDB();
  // Idempotency: unique eventId means duplicates are ignored.
  try {
    await PaymentEvent.create({ eventId: event.id, provider: "stripe", type: event.type });
  } catch (e: unknown) {
    if ((e as { code?: number }).code === 11000) return new Response("duplicate", { status: 200 });
    throw e;
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const orderId = session.metadata?.orderId;
  if (!orderId) return new Response("ok");

  if ((event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") && session.payment_status === "paid") {
    const order = await Order.findOne({ _id: orderId, paymentSessionId: session.id }).lean();
    if (!order) return new Response("ok");
    if (session.amount_total !== order.totalCents) {
      console.error("Amount mismatch on", order.orderNumber);
      await Order.updateOne({ _id: orderId }, { adminNotes: `${order.adminNotes ?? ""}\nPAYMENT AMOUNT MISMATCH — review.` });
      return new Response("ok");
    }
    const updated = await Order.findOneAndUpdate(
      { _id: orderId, status: "pending_payment" },
      { status: "paid", paymentStatus: "paid", reservationExpiresAt: null }, { returnDocument: "after" }
    ).lean();
    if (updated) {
      await consumeDiscount(updated.discountCode);
      const emailStatus = await sendOrderEmails(publicOrder(updated), "paid");
      await Order.updateOne({ _id: orderId }, { emailStatus });
    }
    await PaymentEvent.updateOne({ eventId: event.id }, { order: orderId });
  }

  if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    const o = await Order.findOneAndUpdate({ _id: orderId, status: "pending_payment" }, { status: "cancelled", paymentStatus: event.type.endsWith("failed") ? "failed" : "expired" });
    if (o) await releaseInventory(orderId);
  }
  return new Response("ok");
}
