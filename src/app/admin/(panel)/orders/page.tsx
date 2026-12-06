"use client";
import Link from "next/link";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, PageTitle } from "@/components/admin/api";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatCents } from "@/lib/pricing/money";

type O = { _id: string; orderNumber: string; status: string; paymentStatus: string; customer: { name: string; email: string }; totalCents: number; createdAt: string; items: { quantity: number }[] };

function Orders() {
  const sp = useSearchParams(); const router = useRouter();
  const [rows, setRows] = useState<O[] | null>(null); const [q, setQ] = useState("");
  const status = sp.get("status") ?? "";
  useEffect(() => { setRows(null); api<{ items: O[] }>(`/api/admin/orders?status=${status}&q=${encodeURIComponent(q)}`).then((j) => setRows(j?.items ?? [])); }, [status, q]);
  return (
    <div>
      <PageTitle title={status === "paid" ? "Production Queue" : "Orders"} />
      <div className="mb-4 flex flex-wrap gap-2">
        <select aria-label="Filter by status" value={status} onChange={(e) => router.replace(`/admin/orders${e.target.value ? `?status=${e.target.value}` : ""}`)} className="input w-auto">
          <option value="">All statuses</option>{ORDER_STATUSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <input aria-label="Search orders" placeholder="Order # or email" onKeyDown={(e) => e.key === "Enter" && setQ((e.target as HTMLInputElement).value)} className="input w-64" />
      </div>
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-muted"><tr><th className="px-4 py-3">Order</th><th>Customer</th><th>Items</th><th>Status</th><th>Payment</th><th className="text-right">Total</th><th className="px-4 text-right">Date</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows === null ? <tr><td colSpan={7} className="p-4"><div className="skeleton h-6" /></td></tr> : rows.map((o) => (
              <tr key={o._id} className="hover:bg-zinc-50">
                <td className="px-4 py-2.5"><Link href={`/admin/orders/${o._id}`} className="font-semibold text-deep">{o.orderNumber}</Link></td>
                <td>{o.customer?.name}<br /><span className="text-xs text-muted">{o.customer?.email}</span></td>
                <td>{o.items.reduce((a, i) => a + i.quantity, 0)}</td>
                <td><span className="chip bg-zinc-100">{o.status.replace(/_/g, " ")}</span></td>
                <td><span className={`chip ${o.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{o.paymentStatus}</span></td>
                <td className="text-right">{formatCents(o.totalCents)}</td><td className="px-4 text-right text-xs text-muted">{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {rows?.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted">No orders.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Orders /></Suspense>; }
