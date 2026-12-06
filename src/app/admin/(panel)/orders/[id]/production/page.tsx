import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db/connect";
import { Order } from "@/models";
import { isObjectId } from "@/services/catalog";
import type { AdminOrderItem } from "@/services/orders";
import { PrintButton } from "@/components/admin/PrintButton";

/** Printable production sheet — includes private color SKUs. Admin-only route. */
export default async function Production({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!isObjectId(id)) notFound();
  await connectDB();
  const o = await Order.findById(id).lean(); if (!o) notFound();
  return (
    <div className="mx-auto max-w-3xl bg-white p-8 text-black print:p-0">
      <style>{`@media print { aside, .lg\\:hidden, .no-print { display:none !important } .lg\\:pl-64 { padding:0 !important } }`}</style>
      <div className="flex items-start justify-between border-b-2 border-black pb-4">
        <div><p className="text-xs uppercase tracking-widest">132 Custom Tackle — Production Order</p><h1 className="text-3xl font-black">{o.orderNumber}</h1><p className="text-sm">Placed {new Date(o.createdAt).toLocaleString()} · Status: {o.status.replace(/_/g, " ")}</p></div>
        <PrintButton />
      </div>
      <table className="mt-6 w-full border-collapse text-sm">
        <thead><tr className="border-b border-black text-left"><th className="py-2">#</th><th>Product</th><th>Weight</th><th>Hook</th><th>Color (public / SKU)</th><th>Skirt</th><th>Pack</th><th className="text-right">Qty</th></tr></thead>
        <tbody>
          {(o.items as AdminOrderItem[]).map((i, n) => (
            <tr key={n} className="border-b border-zinc-300 align-top">
              <td className="py-2">{n + 1}</td><td>{i.name}<br /><span className="text-xs">{i.productionSku}</span></td><td>{i.config?.weightLabel}</td>
              <td>{i.config?.hookModel} {i.config?.hookSize}</td>
              <td>{i.config?.colorName ?? i.config?.headColorName}<br /><b className="text-xs">{i.privateColorSku ?? "—"}</b></td>
              <td>{i.config?.skirtName ?? "—"}</td><td>{i.config?.packLabel}</td><td className="text-right text-lg font-bold">{i.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
        <div><p className="font-bold">Ship to</p><p>{o.customer?.name}<br />{o.shippingAddress?.line1} {o.shippingAddress?.line2}<br />{o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.postalCode}</p><p className="mt-1">Method: {o.shippingMethod?.label}</p></div>
        <div><p className="font-bold">Notes</p><p className="whitespace-pre-line">{o.notes || "—"}</p></div>
      </div>
      <div className="mt-10 grid grid-cols-3 gap-6 text-xs"><p className="border-t border-black pt-1">Built by</p><p className="border-t border-black pt-1">Checked by</p><p className="border-t border-black pt-1">Packed date</p></div>
    </div>
  );
}
