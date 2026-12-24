"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Plus, Save, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { RESOURCE_MAP, type Field } from "@/config/admin-resources";
import { HOOK_SIZES } from "@/lib/constants";
import { LocalImageField } from "./LocalImageField";
import { api } from "./api";

type Doc = Record<string, unknown>;

export function ResourceForm({ resourceKey, id }: { resourceKey: string; id: string }) {
  const r = RESOURCE_MAP[resourceKey]; const router = useRouter();
  const isNew = id === "new";
  const [doc, setDoc] = useState<Doc | null>(isNew ? defaults(r.fields) : null);
  const [saving, setSaving] = useState(false);
  const [refs, setRefs] = useState<Record<string, { _id: string; label: string }[]>>({});

  useEffect(() => { if (!isNew) api<{ item: Doc }>(`/api/admin/r/${resourceKey}/${id}`).then((j) => j && setDoc(j.item)); }, [resourceKey, id, isNew]);
  useEffect(() => {
    const need = [...new Set(r.fields.filter((f) => f.ref).map((f) => f.ref!))];
    need.forEach(async (key) => {
      const f = r.fields.find((x) => x.ref === key)!;
      const j = await api<{ items: Doc[] }>(`/api/admin/r/${key}?limit=200`);
      if (j) setRefs((cur) => ({ ...cur, [key]: j.items.map((i) => ({ _id: String(i._id), label: String(i[f.refLabel ?? "name"] ?? i._id) })) }));
    });
  }, [r]);

  if (!doc) return <div className="skeleton h-96" />;
  const set = (k: string, v: unknown) => setDoc((d) => ({ ...d!, [k]: v }));

  async function save() {
    setSaving(true);
    const body: Doc = {}; for (const f of r.fields) if (f.name in doc!) body[f.name] = doc![f.name];
    const j = await api<{ item: Doc }>(isNew ? `/api/admin/r/${resourceKey}` : `/api/admin/r/${resourceKey}/${id}`, isNew ? "POST" : "PATCH", body);
    setSaving(false);
    if (j) { toast.success("Saved"); if (isNew) router.replace(`/admin/r/${resourceKey}/${String(j.item._id)}`); else setDoc(j.item); }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><Link href={`/admin/r/${resourceKey}`} className="flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />{r.label}</Link>
          <h1 className="font-display text-3xl font-extrabold uppercase">{isNew ? `New ${r.label.replace(/s$/, "")}` : String(doc[r.titleField] ?? "Edit")}</h1></div>
        <div className="flex gap-2">
          {resourceKey === "products" && !isNew && <a href={`/shop/${doc.slug}`} target="_blank" className="btn-ghost h-10 text-sm"><ExternalLink className="h-4 w-4" />View</a>}
          {resourceKey === "fit-index" && !isNew && typeof doc.image === "string" && /^\d+-[a-f0-9]+\.\w+$/.test(doc.image) && (
            <>
              <a href={`/api/private-uploads/${doc.image}`} target="_blank" className="btn-ghost h-10 text-sm">View private photo</a>
              <button onClick={async () => { if (await api("/api/admin/fit-publish-photo", "POST", { id })) { toast.success("Photo published"); location.reload(); } }} className="btn-ghost h-10 text-sm">Publish photo</button>
            </>
          )}
          {resourceKey === "gallery" && !isNew && typeof doc.image === "string" && /^\d+-[a-f0-9]+\.\w+$/.test(doc.image) && (
            <>
              <a href={`/api/private-uploads/${doc.image}`} target="_blank" className="btn-ghost h-10 text-sm">View submitted photo</a>
              <button onClick={async () => { if (await api("/api/admin/gallery-publish-photo", "POST", { id })) { toast.success("Catch approved and published"); location.reload(); } }} className="btn-ghost h-10 text-sm">Approve &amp; publish</button>
            </>
          )}
          {resourceKey === "custom-color-requests" && typeof doc.referenceImage === "string" && doc.referenceImage && <a href={`/api/private-uploads/${doc.referenceImage}`} target="_blank" className="btn-ghost h-10 text-sm">View reference photo</a>}
          <button onClick={save} disabled={saving} className="btn-primary h-10 text-base">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save</button>
        </div>
      </div>
      {resourceKey === "fit-index" && Boolean(doc.submitter) && <p className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">Public submission — review carefully. Approve, then publish. Submitter identity is never shown publicly.</p>}
      <div className="grid gap-5 rounded-lg border border-line bg-white p-6 md:grid-cols-2">
        {r.fields.map((f) => <div key={f.name} className={["textarea", "images", "refs", "specs", "sizes", "sections", "image"].includes(f.type) ? "md:col-span-2" : ""}><Input f={f} value={doc[f.name]} onChange={(v) => set(f.name, v)} refs={refs[f.ref ?? ""] ?? []} /></div>)}
      </div>
    </div>
  );
}

function defaults(fields: Field[]) {
  const d: Doc = {};
  for (const f of fields) d[f.name] = f.type === "boolean" ? false : ["refs", "images", "tags", "specs"].includes(f.type) ? [] : f.type === "sizes" ? HOOK_SIZES.map((s) => ({ size: s, enabled: false })) : f.type === "sections" ? { sections: [] } : f.type === "color" ? "#000000" : "";
  return d;
}

function Input({ f, value, onChange, refs }: { f: Field; value: unknown; onChange: (v: unknown) => void; refs: { _id: string; label: string }[] }) {
  const id = `f-${f.name}`;
  const lbl = <label htmlFor={id} className="label">{f.label}{f.required && <span className="text-deep"> *</span>}{f.private && <span className="chip ml-2 bg-amber-100 text-amber-800">Private</span>}</label>;
  const help = f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>;
  const v = value as never;
  switch (f.type) {
    case "textarea": return <div>{lbl}<textarea id={id} value={v ?? ""} onChange={(e) => onChange(e.target.value)} rows={5} className="textarea" />{help}</div>;
    case "number": return <div>{lbl}<input id={id} type="number" step="any" value={v ?? ""} onChange={(e) => onChange(e.target.value)} className="input" />{help}</div>;
    case "cents": return <div>{lbl}<div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">$</span><input id={id} type="number" step="0.01" min="0" value={value == null || value === "" ? "" : (Number(value) / 100).toFixed(2)} onChange={(e) => onChange(e.target.value === "" ? "" : Math.round(Number(e.target.value) * 100))} className="input pl-7" /></div>{help}</div>;
    case "boolean": return <label className="flex cursor-pointer items-center gap-2 pt-6 text-sm font-semibold"><input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-glow" />{f.label}{help}</label>;
    case "select": return <div>{lbl}<select id={id} value={v ?? ""} onChange={(e) => onChange(e.target.value)} className="input"><option value="">—</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>{help}</div>;
    case "color": return <div>{lbl}<div className="flex gap-2"><input type="color" aria-label={`${f.label} picker`} value={v || "#000000"} onChange={(e) => onChange(e.target.value)} className="h-11 w-14 rounded border border-line" /><input id={id} value={v ?? ""} onChange={(e) => onChange(e.target.value)} className="input" /></div>{help}</div>;
    case "date": return <div>{lbl}<input id={id} type="datetime-local" value={value ? new Date(String(value)).toISOString().slice(0, 16) : ""} onChange={(e) => onChange(e.target.value)} className="input" />{help}</div>;
    case "tags": return <div>{lbl}<input id={id} value={Array.isArray(value) ? value.join(", ") : (v ?? "")} onChange={(e) => onChange(e.target.value.split(",").map((s) => s.trim()))} className="input" />{help}</div>;
    case "image": return <div><LocalImageField label={f.label} value={v} onChange={onChange} folder={f.folder} />{help}</div>;
    case "images": {
      const arr = (Array.isArray(value) ? value : []) as string[];
      return <div><span className="label">{f.label}</span><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{arr.map((url, i) => <LocalImageField key={url + i} value={url} folder={f.folder} onChange={(u) => onChange(u ? arr.map((x, j) => (j === i ? u : x)) : arr.filter((_, j) => j !== i))} />)}<LocalImageField value="" folder={f.folder} onChange={(u) => u && onChange([...arr, u])} /></div>{help}</div>;
    }
    case "ref": return <div>{lbl}<select id={id} value={v ?? ""} onChange={(e) => onChange(e.target.value)} className="input"><option value="">—</option>{refs.map((r) => <option key={r._id} value={r._id}>{r.label}</option>)}</select>{help}</div>;
    case "refs": {
      const sel = new Set(((value as string[]) ?? []).map(String));
      return <div><span className="label">{f.label}</span><div className="flex flex-wrap gap-2">{refs.map((r) => <label key={r._id} className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${sel.has(r._id) ? "border-glow bg-glow/10" : "border-line"}`}><input type="checkbox" className="accent-glow" checked={sel.has(r._id)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(r._id); else n.delete(r._id); onChange([...n]); }} />{r.label}</label>)}{!refs.length && <span className="text-sm text-muted">None available yet.</span>}</div>{help}</div>;
    }
    case "specs": {
      const arr = ((value as { label: string; value: string }[]) ?? []);
      return <div><span className="label">{f.label}</span><div className="space-y-2">{arr.map((s, i) => <div key={i} className="flex gap-2"><input aria-label="Spec label" value={s.label} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} placeholder="Label" className="input" /><input aria-label="Spec value" value={s.value} onChange={(e) => onChange(arr.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} placeholder="Value" className="input" /><button type="button" onClick={() => onChange(arr.filter((_, j) => j !== i))} aria-label="Remove"><Trash2 className="h-4 w-4 text-muted" /></button></div>)}<button type="button" onClick={() => onChange([...arr, { label: "", value: "" }])} className="btn-ghost h-9 text-sm"><Plus className="h-4 w-4" />Add spec</button></div></div>;
    }
    case "sizes": {
      const arr = (value as { size: string; enabled: boolean }[]) ?? [];
      const map = new Map(arr.map((s) => [s.size, s.enabled]));
      return <div><span className="label">{f.label}</span><div className="flex flex-wrap gap-2">{HOOK_SIZES.map((s) => <label key={s} className={`flex cursor-pointer items-center gap-1.5 rounded-md border-2 px-3 py-1.5 font-display text-lg font-bold ${map.get(s) ? "border-glow bg-glow/10" : "border-line"}`}><input type="checkbox" className="accent-glow" checked={!!map.get(s)} onChange={(e) => onChange(HOOK_SIZES.map((x) => ({ size: x, enabled: x === s ? e.target.checked : !!map.get(x) })))} />{s}{(s === "6/0" || s === "7/0") && <span className="text-xs font-normal text-amber-700">confirm stock/cost</span>}</label>)}</div>{help}</div>;
    }
    case "sections": {
      const data = (value as { sections?: { title: string; body: string }[] }) ?? {}; const arr = data.sections ?? [];
      const up = (n: typeof arr) => onChange({ ...data, sections: n });
      return <div><span className="label">{f.label}</span><div className="space-y-3">{arr.map((s, i) => <div key={i} className="rounded-md border border-line p-3"><div className="flex gap-2"><input aria-label="Section title" value={s.title} onChange={(e) => up(arr.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} placeholder="Section title" className="input" /><button type="button" onClick={() => up(arr.filter((_, j) => j !== i))} aria-label="Remove section"><Trash2 className="h-4 w-4 text-muted" /></button></div><textarea aria-label="Section body" value={s.body} onChange={(e) => up(arr.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))} rows={4} className="textarea mt-2" /></div>)}<button type="button" onClick={() => up([...arr, { title: "", body: "" }])} className="btn-ghost h-9 text-sm"><Plus className="h-4 w-4" />Add section</button></div></div>;
    }
    default: return <div>{lbl}<input id={id} value={v ?? ""} onChange={(e) => onChange(e.target.value)} className="input" />{help}</div>;
  }
}
