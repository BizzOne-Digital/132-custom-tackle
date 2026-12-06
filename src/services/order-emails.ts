import "server-only";
import { sendEmail, layout, esc, notifyAdmin } from "@/lib/email";
import { formatCents } from "@/lib/pricing/money";
import type { PublicOrder } from "./orders";

export function configText(c: Record<string, unknown> | undefined) {
  if (!c) return "";
  return [c.weightLabel, c.hookModel, c.hookSize && `Hook ${c.hookSize}`, c.colorName, c.headColorName && `Head: ${c.headColorName}`, c.skirtName && `Skirt: ${c.skirtName}`, c.packLabel]
    .filter(Boolean).join(" · ");
}

const titles = {
  received: "We received your order",
  paid: "Payment confirmed — thank you!",
  shipped: "Your order has shipped",
  status: "Order status update",
} as const;

/** Customer email uses only the public order projection — no private SKUs or supplier info. */
export async function sendOrderEmails(o: PublicOrder, kind: keyof typeof titles) {
  const rows = o.items.map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee"><b>${esc(i.name)}</b><br><span style="color:#71717a;font-size:13px">${esc(configText(i.config as Record<string, unknown>))}</span></td><td style="text-align:right;border-bottom:1px solid #eee">${i.quantity} × ${formatCents(i.unitCents ?? 0)}</td></tr>`).join("");
  const body = `<p>Order <b>${esc(o.orderNumber)}</b> — status: <b>${esc(o.status.replace(/_/g, " "))}</b></p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}</table>
    <p style="text-align:right">Subtotal ${formatCents(o.subtotalCents ?? 0)}<br>${o.discountCents ? `Discount −${formatCents(o.discountCents)}<br>` : ""}Shipping ${formatCents(o.shippingCents ?? 0)}<br>Tax ${formatCents(o.taxCents ?? 0)}<br><b>Total ${formatCents(o.totalCents ?? 0)}</b></p>
    ${o.tracking?.number ? `<p>Tracking: ${esc(o.tracking.carrier)} ${esc(o.tracking.number)}</p>` : ""}`;
  const status = await sendEmail(o.customer.email, `${titles[kind]} — ${o.orderNumber}`, layout(titles[kind], body));
  if (kind === "received" || kind === "paid") await notifyAdmin(`New order ${o.orderNumber}`, [["Customer", o.customer.name], ["Total", formatCents(o.totalCents ?? 0)], ["Status", o.status]]);
  return status;
}
