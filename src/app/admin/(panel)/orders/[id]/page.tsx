import Link from "next/link";
import { notFound } from "next/navigation";
import { Printer, ArrowLeft } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Order } from "@/models";
import { formatCents } from "@/lib/pricing/money";
import { isObjectId } from "@/services/catalog";
import type { AdminOrderItem } from "@/services/orders";
import { OrderActions } from "@/components/admin/OrderActions";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!isObjectId(id)) notFound();
  await connectDB();
  const o = await Order.findById(id).lean();
  if (!o) notFound();
  const a = o.shippingAddress;
  return (
    <div>
      <Link href="/admin/orders" className="flex items-center gap-1 text-sm text-muted"><ArrowLeft className="h-4 w-4" />Orders</Link>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold">{o.orderNumber}</h1>
        <Link href={`/admin/orders/${id}/production`} target="_blank" className="btn-dark h-10 text-base"><Printer className="h-4 w-4" />Production Order</Link>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-lg border border-line bg-white">
            <h2 className="border-b border-line px-5 py-3 font-semibold">Items</h2>
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-muted"><tr><th className="px-5 py-2 text-left">Product / Configuration</th><th className="text-left">Private</th><th>Qty</th><th className="px-5 text-right">Total</th></tr></thead>
              <tbody className="divide-y divide-line">
                {(o.items as AdminOrderItem[]).map((i, n) => (
                  <tr key={n}>
                    <td className="px-5 py-3"><p className="font-semibold">{i.name}</p><p className="text-xs text-muted">{[i.config?.weightLabel, i.config?.hookModel, i.config?.hookSize && `Hook ${i.config.hookSize}`, i.config?.colorName, i.config?.headColorName && `Head: ${i.config.headColorName}`, i.config?.skirtName && `Skirt: ${i.config.skirtName}`, i.config?.packLabel].filter(Boolean).join(" · ")}</p></td>
                    <td className="text-xs"><span className="text-amber-800">{i.privateColorSku || "—"}</span><br /><span className="text-muted">{i.productionSku}</span></td>
                    <td className="text-center">{i.quantity}</td><td className="px-5 text-right">{formatCents(i.totalCents ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="space-y-1 border-t border-line p-5 text-sm">
              {([["Subtotal", o.subtotalCents], ["Discount" + (o.discountCode ? ` (${o.discountCode})` : ""), -(o.discountCents ?? 0)], ["Shipping", o.shippingCents], ["Tax", o.taxCents]] as [string, number][]).map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-muted">{k}</dt><dd>{formatCents(v ?? 0)}</dd></div>)}
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{formatCents(o.totalCents ?? 0)}</dd></div>
            </dl>
          </section>
          {o.notes && <section className="rounded-lg border border-line bg-white p-5"><h2 className="font-semibold">Customer notes</h2><p className="mt-1 whitespace-pre-line text-sm">{o.notes}</p></section>}
        </div>
        <div className="space-y-6">
          <section className="rounded-lg border border-line bg-white p-5 text-sm">
            <h2 className="font-semibold">Customer</h2>
            <p className="mt-2">{o.customer?.name}<br /><a href={`mailto:${o.customer?.email}`} className="text-deep">{o.customer?.email}</a><br />{o.customer?.phone}</p>
            <h2 className="mt-4 font-semibold">Ship to</h2>
            <p className="mt-1">{a?.line1}{a?.line2 && <>, {a.line2}</>}<br />{a?.city}, {a?.state} {a?.postalCode}<br />{a?.country}</p>
            <p className="mt-3 text-muted">Method: {o.shippingMethod?.label ?? "—"}</p>
            <p className="mt-1 text-muted">Payment: {o.paymentProvider} · <b>{o.paymentStatus}</b></p>
            <p className="mt-1 text-muted">Email: {o.emailStatus}</p>
            <p className="mt-1 text-muted">Placed {new Date(o.createdAt).toLocaleString()}</p>
          </section>
          <OrderActions id={id} status={o.status} paymentStatus={o.paymentStatus} adminNotes={o.adminNotes ?? ""} tracking={{ carrier: o.tracking?.carrier ?? "", number: o.tracking?.number ?? "", url: o.tracking?.url ?? "" }} />
        </div>
      </div>
    </div>
  );
}
