import "server-only";
import { ProductVariant, SkirtPattern, Order } from "@/models";

type Item = { variant: unknown; quantity: number; config?: { skirtId?: string } };

/** Atomic conditional decrements; rolls back on any failure. */
export async function reserveInventory(items: Item[]) {
  const done: (() => Promise<unknown>)[] = [];
  try {
    for (const it of items) {
      const r = await ProductVariant.updateOne({ _id: it.variant, stock: { $gte: it.quantity } }, { $inc: { stock: -it.quantity } });
      if (r.modifiedCount !== 1) throw new Error("stock");
      done.push(() => ProductVariant.updateOne({ _id: it.variant }, { $inc: { stock: it.quantity } }));
      if (it.config?.skirtId) {
        const s = await SkirtPattern.updateOne({ _id: it.config.skirtId, stock: { $gte: it.quantity } }, { $inc: { stock: -it.quantity } });
        if (s.modifiedCount !== 1) throw new Error("stock");
        done.push(() => SkirtPattern.updateOne({ _id: it.config!.skirtId }, { $inc: { stock: it.quantity } }));
      }
    }
    return true;
  } catch {
    for (const undo of done.reverse()) await undo();
    return false;
  }
}

export async function releaseInventory(orderId: unknown) {
  // flip flag atomically so release happens exactly once
  const order = await Order.findOneAndUpdate(
    { _id: orderId, inventoryReserved: true, inventoryReleased: false },
    { inventoryReleased: true }, { returnDocument: "after" }
  ).lean();
  if (!order) return;
  for (const it of order.items) {
    await ProductVariant.updateOne({ _id: it.variant }, { $inc: { stock: it.quantity ?? 0 } });
    if (it.config?.skirtId) await SkirtPattern.updateOne({ _id: it.config.skirtId }, { $inc: { stock: it.quantity ?? 0 } });
  }
}

/** Expire unpaid orders past their reservation window and release stock. */
export async function expireStaleOrders() {
  const stale = await Order.find({ status: "pending_payment", reservationExpiresAt: { $lt: new Date() }, inventoryReleased: false }).select("_id").lean();
  for (const o of stale) {
    await releaseInventory(o._id);
    await Order.updateOne({ _id: o._id, status: "pending_payment" }, { status: "cancelled", paymentStatus: "expired" });
  }
  return stale.length;
}
