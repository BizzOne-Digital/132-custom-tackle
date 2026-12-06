import "server-only";
import crypto from "crypto";
import { Order, DiscountCode } from "@/models";

export const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

export function newOrderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `132-${ymd}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Look up a guest order using its unguessable access token. */
export async function findOrderByToken(orderNumber: string, token: string) {
  if (!token || token.length < 20) return null;
  return Order.findOne({ orderNumber, accessTokenHash: hashToken(token) }).lean();
}

export async function consumeDiscount(code?: string | null) {
  if (!code) return;
  await DiscountCode.updateOne(
    { code, $or: [{ usageLimit: null }, { usageLimit: { $exists: false } }, { $expr: { $lt: ["$usedCount", "$usageLimit"] } }] },
    { $inc: { usedCount: 1 } }
  );
}

/** Customer-safe projection: no private SKUs, supplier data, or admin notes. */
type Addr = { line1?: string; line2?: string; city?: string; state?: string; postalCode?: string; country?: string };
export type PublicOrderItem = { name?: string; image?: string; config?: Record<string, string | number | undefined>; quantity?: number; unitCents?: number; totalCents?: number };
export type PublicOrder = {
  orderNumber: string; status: string; paymentStatus: string; createdAt?: Date; customer: { name?: string; email?: string };
  shippingAddress?: Addr; shippingMethod?: { key?: string; label?: string }; items: PublicOrderItem[];
  subtotalCents?: number; discountCents?: number; discountCode?: string; shippingCents?: number; taxCents?: number; totalCents?: number;
  tracking?: { carrier?: string; number?: string; url?: string }; paymentProvider?: string;
};
export function publicOrder(o: any): PublicOrder { // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    orderNumber: o.orderNumber, status: o.status, paymentStatus: o.paymentStatus,
    customer: { name: o.customer?.name, email: o.customer?.email },
    shippingAddress: plain(o.shippingAddress), shippingMethod: plain(o.shippingMethod),
    items: (o.items || []).map((i: any) => ({ name: i.name, image: i.image, config: plain(i.config), quantity: i.quantity, unitCents: i.unitCents, totalCents: i.totalCents })), // eslint-disable-line @typescript-eslint/no-explicit-any
    subtotalCents: o.subtotalCents, discountCents: o.discountCents, discountCode: o.discountCode,
    shippingCents: o.shippingCents, taxCents: o.taxCents, totalCents: o.totalCents,
    tracking: o.tracking ? JSON.parse(JSON.stringify(o.tracking)) : undefined, paymentProvider: o.paymentProvider,
    createdAt: o.createdAt,
  };
}

const plain = <T,>(v: T): T => (v ? JSON.parse(JSON.stringify(v)) : v);

/** Admin-side order item shape (includes private production fields). */
export type AdminOrderItem = {
  name?: string; quantity?: number; totalCents?: number; privateColorSku?: string; productionSku?: string;
  config?: { weightLabel?: string; hookModel?: string; hookSize?: string; colorName?: string; headColorName?: string; skirtName?: string; packLabel?: string };
};
