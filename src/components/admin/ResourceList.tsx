"use client";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Trash2, Check, X as XIcon } from "lucide-react";
import { RESOURCE_MAP, type Field } from "@/config/admin-resources";
import { api, PageTitle } from "./api";
import { formatCents } from "@/lib/pricing/money";
import { toast } from "sonner";

type Row = Record<string, unknown> & { _id: string };

export function ResourceList({ resourceKey }: { resourceKey: string }) {
  const r = RESOURCE_MAP[resourceKey];
  const sp = useSearchParams();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState(""); const [page, setPage] = useState(1); const [pages, setPages] = useState(1); const [total, setTotal] = useState(0);
  const filters = [...sp.entries()].filter(([k]) => k.startsWith("f.")).map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join("");
  const load = useCallback(async () => {
    setRows(null);
    const j = await api<{ items: Row[]; pages: number; total: number }>(`/api/admin/r/${resourceKey}?page=${page}&q=${encodeURIComponent(q)}${filters}`);
    if (j) { setRows(j.items); setPages(j.pages); setTotal(j.total); } else setRows([]);
  }, [resourceKey, page, q, filters]);
  useEffect(() => { load(); }, [load]);
  if (!r) return <p>Unknown resource</p>;
  const cols = r.fields.filter((f) => f.list).slice(0, 6);

  async function del(id: string) {
    if (!confirm(resourceKey === "products" ? "Archive this product? It will be unpublished." : "Delete this record permanently?")) return;
    if (await api(`/api/admin/r/${resourceKey}/${id}`, "DELETE")) { toast.success(resourceKey === "products" ? "Archived" : "Deleted"); load(); }
  }

  return (
    <div>
      <PageTitle title={r.label}>{!r.noCreate && <Link href={`/admin/r/${resourceKey}/new`} className="btn-primary h-10 text-base"><Plus className="h-4 w-4" />Add</Link>}</PageTitle>
      {filters && <p className="mb-3 text-sm text-muted">Filtered: {filters.replace(/&f\./g, " ").replace(/=/g, ": ")} · <Link href={`/admin/r/${resourceKey}`} className="text-deep underline">clear</Link></p>}
      <form onSubmit={(e) => { e.preventDefault(); setPage(1); load(); }} className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="input pl-9" />
      </form>
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-xs uppercase text-muted"><tr>{cols.map((c) => <th key={c.name} className="px-4 py-3 font-semibold">{c.label}</th>)}<th className="px-4 py-3">Updated</th><th /></tr></thead>
          <tbody className="divide-y divide-line">
            {rows === null ? Array.from({ length: 5 }, (_, i) => <tr key={i}><td colSpan={cols.length + 2} className="px-4 py-3"><div className="skeleton h-5" /></td></tr>)
              : rows.length === 0 ? <tr><td colSpan={cols.length + 2} className="px-4 py-10 text-center text-muted">No records yet.</td></tr>
              : rows.map((row) => (
                <tr key={row._id} className="hover:bg-zinc-50">
                  {cols.map((c, i) => <td key={c.name} className="px-4 py-2.5">{i === 0 ? <Link href={`/admin/r/${resourceKey}/${row._id}`} className="font-semibold text-deep hover:underline">{cell(c, row[c.name]) || "(untitled)"}</Link> : cell(c, row[c.name])}</td>)}
                  <td className="px-4 py-2.5 text-xs text-muted">{row.updatedAt ? new Date(String(row.updatedAt)).toLocaleDateString() : ""}</td>
                  <td className="px-4 py-2.5 text-right"><button onClick={() => del(row._id)} aria-label="Delete" className="p-1 text-muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-muted">
        <span>{total} records</span>
        {pages > 1 && <div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(page - 1)} className="btn-ghost h-9 text-sm">Prev</button><span className="self-center">{page}/{pages}</span><button disabled={page >= pages} onClick={() => setPage(page + 1)} className="btn-ghost h-9 text-sm">Next</button></div>}
      </div>
    </div>
  );
}

function cell(f: Field, v: unknown): React.ReactNode {
  if (v == null || v === "") return <span className="text-zinc-300">—</span>;
  switch (f.type) {
    case "boolean": return v ? <Check className="h-4 w-4 text-emerald-600" /> : <XIcon className="h-4 w-4 text-zinc-300" />;
    case "cents": return formatCents(Number(v));
    case "color": return <span className="flex items-center gap-2"><span className="h-5 w-5 rounded-full border" style={{ background: String(v) }} />{String(v)}</span>;
    case "image": return <span className="relative block h-10 w-10 overflow-hidden rounded bg-off"><Image src={String(v)} alt="" fill sizes="40px" className="object-cover" /></span>;
    case "date": return new Date(String(v)).toLocaleDateString();
    case "select": return <span className="chip bg-zinc-100 text-zinc-700">{String(v)}</span>;
    case "ref": return <span className="text-xs text-muted">linked</span>;
    default: return String(Array.isArray(v) ? v.join(", ") : v).slice(0, 60);
  }
}
