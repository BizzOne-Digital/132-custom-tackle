"use client";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { api, PageTitle } from "@/components/admin/api";
import { HOOK_SIZES } from "@/lib/constants";

type P = { _id: string; name: string; family: string; slug: string };
type W = { key: string; label: string; active: boolean };
type H = { key: string; name: string; sizes: { size: string; enabled: boolean }[] };
type Pk = { key: string; label: string };
type Row = { weightKey: string; hookModelKey?: string; hookSize: string; packKey: string; priceCents: number; stock: number; approved: boolean; active: boolean; productionSku?: string; exists?: boolean; dirty?: boolean };

export default function BuilderAdmin() {
  const [products, setProducts] = useState<P[]>([]); const [weights, setWeights] = useState<W[]>([]); const [hooks, setHooks] = useState<H[]>([]); const [packs, setPacks] = useState<Pk[]>([]);
  const [compat, setCompat] = useState<Record<string, string[]>>({});
  const [pid, setPid] = useState(""); const [pack, setPack] = useState(""); const [rows, setRows] = useState<Record<string, Row>>({}); const [saving, setSaving] = useState(false);
  const product = products.find((p) => p._id === pid);

  useEffect(() => {
    Promise.all([api<{ items: P[] }>("/api/admin/r/products?limit=200"), api<{ items: W[] }>("/api/admin/r/weights?limit=200"), api<{ items: H[] }>("/api/admin/r/hook-models?limit=50"), api<{ items: Pk[] }>("/api/admin/r/packs?limit=50"), api<{ rules: { weightKey: string; sizes: string[] }[] }>("/api/admin/compat")])
      .then(([p, w, h, pk, c]) => { setProducts(p?.items.filter((x) => x.family !== "bait") ?? []); setWeights(w?.items ?? []); setHooks(h?.items ?? []); setPacks(pk?.items ?? []); setPack(pk?.items[0]?.key ?? ""); setCompat(Object.fromEntries((c?.rules ?? []).map((r) => [r.weightKey, r.sizes]))); });
  }, []);
  useEffect(() => {
    if (!pid) return;
    api<{ variants: Row[] }>(`/api/admin/builder?product=${pid}`).then((j) => setRows(Object.fromEntries((j?.variants ?? []).map((v) => [key(v), { ...v, exists: true }]))));
  }, [pid]);

  const key = (r: Pick<Row, "weightKey" | "hookModelKey" | "hookSize" | "packKey">) => [r.weightKey, r.hookModelKey ?? "", r.hookSize, r.packKey].join("|");
  const models = product?.family === "swing" ? hooks : [{ key: "", name: "Flat-eye (no model)", sizes: HOOK_SIZES.map((s) => ({ size: s, enabled: true })) }];
  const dirty = useMemo(() => Object.values(rows).filter((r) => r.dirty), [rows]);

  const upd = (base: Row, patch: Partial<Row>) => setRows((cur) => ({ ...cur, [key(base)]: { ...base, ...cur[key(base)], ...patch, dirty: true } }));

  async function save() {
    setSaving(true);
    const j = await api<{ errors: string[] }>("/api/admin/builder", "PUT", { product: pid, rows: dirty.map(({ exists: _e, dirty: _d, ...r }) => ({ ...r, hookModelKey: r.hookModelKey || undefined })) });
    setSaving(false);
    if (j) { if (j.errors.length) toast.warning(j.errors.join("\n")); else toast.success(`Saved ${dirty.length} combinations`); setRows((c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { ...v, dirty: false, exists: true }]))); }
  }

  return (
    <div>
      <PageTitle title="Jig Builder"><button disabled={!dirty.length || saving} onClick={save} className="btn-primary h-10 text-base">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save {dirty.length || ""}</button></PageTitle>
      <p className="mb-4 max-w-3xl text-sm text-muted">Tick and price only the combinations you have approved and stocked. Swing-jig rows are limited to the <b>Hook Compatibility</b> chart and each hook model&apos;s <b>approved sizes</b>; nothing is generated automatically. Only <b>Approved + Active + in-stock</b> rows appear on the site, and only when the product&apos;s prices are marked approved.</p>
      <div className="mb-6 flex flex-wrap gap-3">
        <select aria-label="Product" value={pid} onChange={(e) => setPid(e.target.value)} className="input w-72"><option value="">Select product…</option>{products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.family})</option>)}</select>
        <select aria-label="Pack" value={pack} onChange={(e) => setPack(e.target.value)} className="input w-48">{packs.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}</select>
      </div>
      {product && models.map((m) => (
        <section key={m.key} className="mb-8">
          <h2 className="mb-2 font-display text-2xl font-bold uppercase">{m.name}</h2>
          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-xs">
              <thead className="bg-zinc-50"><tr><th className="sticky left-0 bg-zinc-50 px-3 py-2 text-left">Weight</th>{HOOK_SIZES.map((s) => <th key={s} className="px-2 py-2">{s}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {weights.filter((w) => w.active).map((w) => (
                  <tr key={w.key}>
                    <td className="sticky left-0 bg-white px-3 py-2 font-semibold">{w.label}</td>
                    {HOOK_SIZES.map((s) => {
                      const allowed = product.family !== "swing" || ((compat[w.key] ?? []).includes(s) && m.sizes.some((x) => x.size === s && x.enabled));
                      const base: Row = { weightKey: w.key, hookModelKey: m.key || undefined, hookSize: s, packKey: pack, priceCents: 0, stock: 0, approved: false, active: true };
                      const r = rows[key(base)];
                      if (!allowed) return <td key={s} className="bg-zinc-100 text-center text-zinc-300" title={product.family === "swing" && (compat[w.key] ?? []).includes(s) ? "Size not approved for this hook model" : "Not compatible"}>—</td>;
                      return (
                        <td key={s} className={`p-1 align-top ${r?.approved ? "bg-glow/10" : ""} ${r?.dirty ? "ring-1 ring-inset ring-amber-400" : ""}`}>
                          <label className="flex items-center gap-1"><input type="checkbox" aria-label={`Approve ${w.label} ${s}`} checked={!!r?.approved} onChange={(e) => upd(r ?? base, { approved: e.target.checked })} className="accent-glow" />on</label>
                          {(r?.approved || r?.exists) && <>
                            <input aria-label="Price USD" type="number" step="0.01" placeholder="$" value={r ? (r.priceCents / 100).toFixed(2) : ""} onChange={(e) => upd(r ?? base, { priceCents: Math.round(Number(e.target.value) * 100) })} className="mt-1 w-16 rounded border border-line px-1 py-0.5" />
                            <input aria-label="Stock" type="number" placeholder="qty" value={r?.stock ?? 0} onChange={(e) => upd(r ?? base, { stock: Math.max(0, Number(e.target.value)) })} className="mt-1 w-16 rounded border border-line px-1 py-0.5" />
                          </>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
