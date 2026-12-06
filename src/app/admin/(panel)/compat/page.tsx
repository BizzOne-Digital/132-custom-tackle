"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, PageTitle } from "@/components/admin/api";
import { HOOK_SIZES, LOCKED_HOOK_SIZES } from "@/lib/constants";

export default function Compat() {
  const [weights, setWeights] = useState<{ key: string; label: string }[]>([]);
  const [rules, setRules] = useState<Record<string, string[]>>({});
  useEffect(() => {
    Promise.all([api<{ items: { key: string; label: string }[] }>("/api/admin/r/weights?limit=100"), api<{ rules: { weightKey: string; sizes: string[] }[] }>("/api/admin/compat")])
      .then(([w, r]) => { setWeights(w?.items ?? []); setRules(Object.fromEntries((r?.rules ?? []).map((x) => [x.weightKey, x.sizes]))); });
  }, []);
  const toggle = (w: string, s: string) => setRules((r) => ({ ...r, [w]: (r[w] ?? []).includes(s) ? r[w].filter((x) => x !== s) : [...(r[w] ?? []), s] }));
  return (
    <div>
      <PageTitle title="Hook Compatibility"><button onClick={async () => { if (await api("/api/admin/compat", "PUT", weights.map((w) => ({ weightKey: w.key, sizes: HOOK_SIZES.filter((s) => (rules[w.key] ?? []).includes(s)) })))) toast.success("Rules saved"); }} className="btn-primary h-10 text-base">Save Rules</button></PageTitle>
      <p className="mb-4 max-w-3xl text-sm text-muted">Football Swing Jigs only. Compatibility does not mean availability: a size also has to be enabled on the hook model and have an approved, in-stock variant. {LOCKED_HOOK_SIZES.join(" and ")} stay locked on the storefront until enabled on a hook model.</p>
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50"><tr><th className="px-4 py-2 text-left">Weight</th>{HOOK_SIZES.map((s) => <th key={s} className={`px-3 py-2 ${LOCKED_HOOK_SIZES.includes(s) ? "text-amber-700" : ""}`}>{s}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">{weights.map((w) => (
            <tr key={w.key}><td className="px-4 py-2 font-semibold">{w.label}</td>{HOOK_SIZES.map((s) => <td key={s} className="text-center"><input type="checkbox" aria-label={`${w.label} ${s}`} checked={(rules[w.key] ?? []).includes(s)} onChange={() => toggle(w.key, s)} className="h-4 w-4 accent-glow" /></td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}
