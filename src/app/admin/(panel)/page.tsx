import Link from "next/link";
import { AlertTriangle, DollarSign, ShoppingBag, Clock, Package, Boxes, Brush, Store, FlaskConical, Mail, CheckCircle2 } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Order, Product, ProductVariant, CustomColorRequest, WholesaleInquiry, FitIndexEntry, NewsletterSubscriber, SkirtPattern } from "@/models";
import { formatCents } from "@/lib/pricing/money";
import { getSettingsUncached } from "@/lib/settings";
import { emailConfigured } from "@/lib/email";
import { activeProvider } from "@/lib/payments";

/** All metrics are live database counts — no fabricated analytics. */
export default async function Dashboard() {
  await connectDB();
  const [total, paid, pending, revenueAgg, products, lowVariants, lowSkirts, ccr, wholesale, fit, subs, recent, s] = await Promise.all([
    Order.countDocuments(), Order.countDocuments({ paymentStatus: "paid" }), Order.countDocuments({ status: "pending_payment" }),
    Order.aggregate([{ $match: { paymentStatus: "paid", status: { $ne: "refunded" } } }, { $group: { _id: null, sum: { $sum: "$totalCents" } } }]),
    Product.countDocuments({ archived: false }), ProductVariant.countDocuments({ approved: true, active: true, stock: { $lte: 5 } }),
    SkirtPattern.countDocuments({ active: true, stock: { $lte: 5 } }),
    CustomColorRequest.countDocuments({ status: "new" }), WholesaleInquiry.countDocuments({ status: "new" }),
    FitIndexEntry.countDocuments({ status: "pending" }), NewsletterSubscriber.countDocuments({ active: true }),
    Order.find().sort({ createdAt: -1 }).limit(8).select("orderNumber status totalCents customer.name createdAt").lean(),
    getSettingsUncached(),
  ]);
  const cards = [
    { l: "Total Orders", v: total, i: ShoppingBag, h: "/admin/orders" }, { l: "Paid Orders", v: paid, i: CheckCircle2, h: "/admin/orders?status=paid" },
    { l: "Revenue (paid)", v: formatCents(revenueAgg[0]?.sum ?? 0), i: DollarSign, h: "/admin/orders" }, { l: "Pending Payment", v: pending, i: Clock, h: "/admin/orders?status=pending_payment" },
    { l: "Products", v: products, i: Package, h: "/admin/r/products" }, { l: "Low Stock (≤5)", v: lowVariants + lowSkirts, i: Boxes, h: "/admin/inventory", warn: lowVariants + lowSkirts > 0 },
    { l: "New Custom Color Requests", v: ccr, i: Brush, h: "/admin/r/custom-color-requests", warn: ccr > 0 }, { l: "New Wholesale Inquiries", v: wholesale, i: Store, h: "/admin/r/wholesale", warn: wholesale > 0 },
    { l: "Pending Fit Submissions", v: fit, i: FlaskConical, h: "/admin/r/fit-index?f.status=pending", warn: fit > 0 }, { l: "Newsletter Subscribers", v: subs, i: Mail, h: "/admin/r/subscribers" },
  ];
  const warnings = [
    !s.checkoutEnabled && "Checkout is disabled — customers cannot place orders.",
    !s.shipping.methods?.some((m) => m.active) && "No active shipping methods configured.",
    !s.tax.approved && "Tax configuration not yet approved.",
    activeProvider() === "manual" && "No payment provider configured — orders are created as Pending Payment (manual).",
    !emailConfigured() && "SMTP not configured — emails are not being sent (submissions still save).",
  ].filter(Boolean) as string[];
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold uppercase">Dashboard</h1>
      {warnings.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
          <p className="flex items-center gap-2 font-semibold text-amber-900"><AlertTriangle className="h-4 w-4" />Needs attention</p>
          <ul className="mt-2 list-disc pl-6 text-sm text-amber-900">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
          <Link href="/admin/launch" className="mt-2 inline-block text-sm font-semibold text-deep underline">Open launch checklist</Link>
        </div>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.l} href={c.h} className={`rounded-lg border bg-white p-4 transition-shadow hover:shadow-md ${c.warn ? "border-amber-300" : "border-line"}`}>
            <c.i className={`h-5 w-5 ${c.warn ? "text-amber-600" : "text-glow"}`} /><p className="mt-3 text-2xl font-bold">{c.v}</p><p className="text-xs text-muted">{c.l}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 font-display text-2xl font-bold uppercase">Recent Orders</h2>
      <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-sm"><tbody className="divide-y divide-line">
          {recent.map((o) => <tr key={String(o._id)}><td className="px-4 py-2.5"><Link href={`/admin/orders/${o._id}`} className="font-semibold text-deep">{o.orderNumber}</Link></td><td className="px-4">{o.customer?.name}</td><td className="px-4"><span className="chip bg-zinc-100">{o.status.replace(/_/g, " ")}</span></td><td className="px-4 text-right">{formatCents(o.totalCents ?? 0)}</td><td className="px-4 text-right text-xs text-muted">{new Date(o.createdAt).toLocaleString()}</td></tr>)}
          {!recent.length && <tr><td className="p-8 text-center text-muted">No orders yet.</td></tr>}
        </tbody></table>
      </div>
    </div>
  );
}
