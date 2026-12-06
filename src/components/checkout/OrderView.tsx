"use client";
import { useEffect } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { formatCents } from "@/lib/pricing/money";
import type { PublicOrder } from "@/services/orders";

const label = (s: string) => s.replace(/_/g, " ");
export function OrderView({ o, clearCart }: { o: PublicOrder; clearCart?: boolean }) {
  const { clear } = useCart();
  useEffect(() => { if (clearCart) clear(); }, [clearCart, clear]);
  const paid = o.paymentStatus === "paid";
  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        {paid ? <CheckCircle2 className="mx-auto h-16 w-16 text-glow" /> : <Clock className="mx-auto h-16 w-16 text-glow" />}
        <h1 className="h-display mt-3 text-5xl">{paid ? "Thank You!" : "Order Received"}</h1>
        <p className="mt-2 text-zinc-600">Order <b>{o.orderNumber}</b> · Status: <b className="capitalize">{label(o.status)}</b></p>
        {!paid && o.status === "pending_payment" && <p className="mt-2 text-sm text-muted">{o.paymentProvider === "stripe" ? "We're confirming your payment. This page updates once payment is verified." : "We'll contact you to confirm payment before your order is processed."}</p>}
      </div>
      <div className="mt-10 rounded-xl border border-line">
        <ul className="divide-y divide-line">
          {o.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-4 p-4 text-sm">
              <div><p className="font-semibold">{i.quantity}× {i.name}</p><p className="text-xs text-muted">{[i.config?.weightLabel, i.config?.hookModel, i.config?.hookSize && `Hook ${i.config.hookSize}`, i.config?.colorName, i.config?.headColorName && `Head: ${i.config.headColorName}`, i.config?.skirtName && `Skirt: ${i.config.skirtName}`, i.config?.packLabel].filter(Boolean).join(" · ")}</p></div>
              <span>{formatCents(i.totalCents ?? 0)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t border-line bg-off p-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCents(o.subtotalCents ?? 0)}</dd></div>
          {!!o.discountCents && <div className="flex justify-between"><dt>Discount</dt><dd>−{formatCents(o.discountCents)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping {o.shippingMethod?.label && `(${o.shippingMethod.label})`}</dt><dd>{formatCents(o.shippingCents ?? 0)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatCents(o.taxCents ?? 0)}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{formatCents(o.totalCents ?? 0)}</dd></div>
        </dl>
      </div>
      {o.tracking?.number && <p className="mt-4 text-center">Tracking: {o.tracking.carrier} {o.tracking.url ? <a href={o.tracking.url} className="font-semibold text-deep underline">{o.tracking.number}</a> : o.tracking.number}</p>}
      {o.shippingAddress?.line1 && <p className="mt-4 text-center text-sm text-muted">Shipping to {o.customer.name}, {o.shippingAddress.line1}, {o.shippingAddress.city}, {o.shippingAddress.state} {o.shippingAddress.postalCode}</p>}
    </div>
  );
}
