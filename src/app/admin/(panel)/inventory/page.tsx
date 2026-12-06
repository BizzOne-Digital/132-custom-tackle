import Link from "next/link";
import { connectDB } from "@/lib/db/connect";
import { ProductVariant, SkirtPattern, Product } from "@/models";
import { formatCents } from "@/lib/pricing/money";

export default async function Inventory() {
  await connectDB();
  const [variants, skirts, products] = await Promise.all([
    ProductVariant.find({ active: true }).sort({ stock: 1 }).limit(300).lean(), SkirtPattern.find().sort({ stock: 1 }).lean(), Product.find().select("name").lean(),
  ]);
  const pn = new Map(products.map((p) => [String(p._id), p.name]));
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold uppercase">Inventory</h1>
      <p className="mt-1 text-sm text-muted">Lowest stock first. Edit stock in <Link href="/admin/builder" className="text-deep underline">Jig Builder</Link> or each variant / skirt record. Reserved stock for unpaid orders is already deducted and auto-released when orders expire.</p>
      <h2 className="mt-6 font-semibold">Variants</h2>
      <div className="mt-2 overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-sm"><thead className="bg-zinc-50 text-left text-xs uppercase text-muted"><tr><th className="px-4 py-2">Product</th><th>Weight</th><th>Hook</th><th>Pack</th><th>Price</th><th>Approved</th><th className="px-4 text-right">Stock</th></tr></thead>
          <tbody className="divide-y divide-line">{variants.map((v) => (
            <tr key={String(v._id)} className={v.stock <= 5 ? "bg-amber-50" : ""}><td className="px-4 py-2"><Link className="text-deep" href={`/admin/r/variants/${v._id}`}>{pn.get(String(v.product))}</Link></td><td>{v.weightKey}</td><td>{v.hookModelKey} {v.hookSize}</td><td>{v.packKey}</td><td>{formatCents(v.priceCents)}</td><td>{v.approved ? "Yes" : "No"}</td><td className={`px-4 text-right font-bold ${v.stock <= 5 ? "text-amber-700" : ""}`}>{v.stock}</td></tr>
          ))}{!variants.length && <tr><td colSpan={7} className="p-6 text-center text-muted">No variants.</td></tr>}</tbody></table>
      </div>
      <h2 className="mt-8 font-semibold">Skirt Patterns</h2>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">{skirts.map((s) => <Link key={String(s._id)} href={`/admin/r/skirts/${s._id}`} className={`flex justify-between rounded-md border p-3 text-sm ${s.stock <= 5 ? "border-amber-300 bg-amber-50" : "border-line bg-white"}`}><span>{s.name}</span><b>{s.stock}</b></Link>)}</div>
    </div>
  );
}
