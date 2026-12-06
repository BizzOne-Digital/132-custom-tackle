"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

type Entry = { id: string; baitMaker: string; baitModel: string; baitLength: string; hookBrand: string; hookModel: string; hookSize: string; notes: string; image: string; products: { slug: string; name: string }[] };

export function FitDirectory({ entries, initial }: { entries: Entry[]; initial: Record<string, string> }) {
  const [f, setF] = useState({ maker: initial.maker ?? "", model: initial.model ?? "", length: initial.length ?? "", hookBrand: "", hookModel: "", hookSize: "" });
  const uniq = (k: keyof Entry) => [...new Set(entries.map((e) => String(e[k])))].filter(Boolean).sort();
  const res = useMemo(() => entries.filter((e) =>
    e.baitMaker.toLowerCase().includes(f.maker.toLowerCase()) && e.baitModel.toLowerCase().includes(f.model.toLowerCase()) &&
    e.baitLength.toLowerCase().includes(f.length.toLowerCase()) && (!f.hookBrand || e.hookBrand === f.hookBrand) &&
    (!f.hookModel || e.hookModel === f.hookModel) && (!f.hookSize || e.hookSize === f.hookSize)), [entries, f]);
  const inp = (k: keyof typeof f, label: string, ph?: string) => (
    <div><label className="label" htmlFor={`fi-${k}`}>{label}</label><input id={`fi-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="input" placeholder={ph} /></div>
  );
  const sel = (k: keyof typeof f, label: string, opts: string[]) => (
    <div><label className="label" htmlFor={`fi-${k}`}>{label}</label><select id={`fi-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="input"><option value="">Any</option>{opts.map((o) => <option key={o}>{o}</option>)}</select></div>
  );
  return (
    <div>
      <div className="grid gap-3 rounded-xl bg-off p-5 sm:grid-cols-3 lg:grid-cols-6">
        {inp("maker", "Bait maker")}{inp("model", "Bait model")}{inp("length", "Bait length", 'e.g. 4"')}
        {sel("hookBrand", "Hook brand", uniq("hookBrand"))}{sel("hookModel", "Hook model", uniq("hookModel"))}{sel("hookSize", "Hook size", uniq("hookSize"))}
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">{res.length} {res.length === 1 ? "entry" : "entries"}</p>
      {res.length ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <div className="hidden grid-cols-[1.2fr_1fr_.6fr_1.4fr_1fr] gap-4 bg-ink px-5 py-3 font-display text-sm font-bold uppercase tracking-wide text-white md:grid">
            <span>Bait Maker</span><span>Model</span><span>Length</span><span>Recommended Hook</span><span />
          </div>
          <ul className="divide-y divide-line">
            {res.map((e) => (
              <li key={e.id} className="grid gap-2 px-5 py-4 md:grid-cols-[1.2fr_1fr_.6fr_1.4fr_1fr] md:items-center md:gap-4">
                <div className="flex items-center gap-3">
                  {e.image && <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded"><Image src={e.image} alt={`${e.baitModel} rigged`} fill sizes="48px" className="object-cover" /></span>}
                  <span className="font-semibold">{e.baitMaker}</span>
                </div>
                <span>{e.baitModel}</span><span>{e.baitLength}</span>
                <div><span className="chip bg-glow/10 text-deep">{e.hookBrand} {e.hookModel} · {e.hookSize}</span>{e.notes && <p className="mt-1 text-xs text-muted">{e.notes}</p>}</div>
                <div className="md:text-right">
                  {e.products.length ? <Link href={`/shop/${e.products[0].slug}`} className="btn-dark h-9 px-3 text-sm">View Compatible Jigs</Link>
                    : <Link href={`/shop?hookSize=${encodeURIComponent(e.hookSize)}`} className="btn-ghost h-9 px-3 text-sm">View Compatible Jigs</Link>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-12 text-center">
          <Search className="mx-auto h-10 w-10 text-glow" />
          <p className="h-display mt-3 text-3xl">{entries.length ? "No matching fits yet" : "The Fit Index is being built"}</p>
          <p className="mt-2 text-muted">Know a great bait + hook pairing? Submit it below — every entry is reviewed before it&apos;s published.</p>
        </div>
      )}
    </div>
  );
}
