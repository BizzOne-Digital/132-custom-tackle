"use client";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X, Search } from "lucide-react";
import type { ProductCard as P } from "@/types/catalog";
import { ProductCard } from "@/components/products/ProductCard";
import { HOOK_SIZES } from "@/lib/constants";

const PER_PAGE = 12;
const CATS = [
  { key: "football-swing-jigs", label: "Football Swing Jigs" },
  { key: "weedless-football-swim-jigs", label: "Weedless Football Swim Jigs" },
];
const COLLS = [{ key: "limited-drops", label: "Limited Color Drops" }, { key: "collab-packs", label: "Collaboration Packs" }];

export function ShopBrowser({ products }: { products: P[] }) {
  const sp = useSearchParams(); const router = useRouter(); const path = usePathname();
  const [drawer, setDrawer] = useState(false);
  const get = (k: string) => sp.get(k) ?? "";
  const list = (k: string) => (sp.get(k) ? sp.get(k)!.split(",") : []);
  const set = (patch: Record<string, string | string[] | null>) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      const val = Array.isArray(v) ? v.join(",") : v;
      if (!val) n.delete(k); else n.set(k, val);
    }
    if (!("page" in patch)) n.delete("page");
    router.replace(`${path}?${n.toString()}`, { scroll: false });
  };
  const toggle = (k: string, v: string) => { const cur = list(k); set({ [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] }); };

  const category = get("category"), collection = get("collection"), q = get("q").toLowerCase();
  const family = category === "football-swing-jigs" ? "swing" : category === "weedless-football-swim-jigs" ? "swim" : null;

  // option sets from actual data within the current category scope
  const scope = products.filter((p) => (!category || p.categorySlug === category) && (!collection || p.collections.includes(collection)));
  const uniq = (a: string[]) => [...new Set(a)];
  const opts = {
    weight: uniq(scope.flatMap((p) => p.weights)),
    hookModel: uniq(scope.flatMap((p) => p.hookModels)),
    hookSize: HOOK_SIZES.filter((s) => scope.some((p) => p.hookSizes.includes(s))) as string[],
    color: uniq(scope.flatMap((p) => p.colors.map((c) => c.name))),
    skirt: uniq(scope.flatMap((p) => p.skirts)),
    pack: uniq(scope.flatMap((p) => p.packCounts.map(String))),
  };
  const prices = scope.map((p) => p.startingPriceCents ?? 0).filter(Boolean);
  const maxPrice = prices.length ? Math.ceil(Math.max(...prices) / 100) : 0;

  const filtered = useMemo(() => {
    const f = { weight: list("weight"), hookModel: list("hookModel"), hookSize: list("hookSize"), color: list("color"), skirt: list("skirt"), pack: list("pack") };
    const pmin = Number(get("min") || 0) * 100, pmax = Number(get("max") || 0) * 100;
    let r = scope.filter((p) =>
      (!q || [p.name, ...p.weights, ...p.colors.map((c) => c.name), ...p.hookModels, ...p.skirts].join(" ").toLowerCase().includes(q)) &&
      (!f.weight.length || f.weight.some((w) => p.weights.includes(w))) &&
      (!f.hookModel.length || f.hookModel.some((h) => p.hookModels.includes(h))) &&
      (!f.hookSize.length || f.hookSize.some((h) => p.hookSizes.includes(h))) &&
      (!f.color.length || f.color.some((c) => p.colors.some((x) => x.name === c))) &&
      (!f.skirt.length || f.skirt.some((s) => p.skirts.includes(s))) &&
      (!f.pack.length || f.pack.some((c) => p.packCounts.includes(Number(c)))) &&
      (get("stock") !== "1" || p.inStock) &&
      (!pmin || (p.startingPriceCents ?? 0) >= pmin) && (!pmax || (p.startingPriceCents ?? Infinity) <= pmax));
    const sort = get("sort") || "featured";
    r = [...r].sort((a, b) =>
      sort === "price-asc" ? (a.startingPriceCents ?? 1e9) - (b.startingPriceCents ?? 1e9)
      : sort === "price-desc" ? (b.startingPriceCents ?? 0) - (a.startingPriceCents ?? 0)
      : sort === "newest" ? b.createdAt.localeCompare(a.createdAt)
      : Number(b.featured) - Number(a.featured));
    return r;
  }, [sp, products]); // eslint-disable-line react-hooks/exhaustive-deps

  const page = Math.max(1, Number(get("page") || 1));
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const activeCount = ["weight", "hookModel", "hookSize", "color", "skirt", "pack"].reduce((a, k) => a + list(k).length, 0) + (get("stock") ? 1 : 0) + (get("min") || get("max") ? 1 : 0);

  const Filters = (
    <div className="space-y-6">
      <Group title="Category">
        <Radio name="cat" label="All Jigs" checked={!category} onChange={() => set({ category: null })} />
        {CATS.filter((c) => products.some((p) => p.categorySlug === c.key)).map((c) => <Radio key={c.key} name="cat" label={c.label} checked={category === c.key} onChange={() => set({ category: c.key, hookModel: null, hookSize: null, skirt: null, color: null, weight: null })} />)}
      </Group>
      {COLLS.some((c) => products.some((p) => p.collections.includes(c.key))) && (
        <Group title="Collections">
          <Radio name="col" label="All" checked={!collection} onChange={() => set({ collection: null })} />
          {COLLS.filter((c) => products.some((p) => p.collections.includes(c.key))).map((c) => <Radio key={c.key} name="col" label={c.label} checked={collection === c.key} onChange={() => set({ collection: c.key })} />)}
        </Group>
      )}
      {maxPrice > 0 && (
        <Group title="Price (USD)">
          <div className="flex items-center gap-2">
            <input aria-label="Minimum price" type="number" min={0} placeholder="Min" defaultValue={get("min")} onBlur={(e) => set({ min: e.target.value || null })} className="input h-9" />
            <span>–</span>
            <input aria-label="Maximum price" type="number" min={0} placeholder={`${maxPrice}`} defaultValue={get("max")} onBlur={(e) => set({ max: e.target.value || null })} className="input h-9" />
          </div>
        </Group>
      )}
      <Checks title="Weight" k="weight" values={opts.weight} list={list} toggle={toggle} />
      {family !== "swim" && <Checks title="Hook Model" k="hookModel" values={opts.hookModel} list={list} toggle={toggle} />}
      <Checks title="Hook Size" k="hookSize" values={opts.hookSize} list={list} toggle={toggle} />
      {family !== "swim" && <Checks title="Paint Color" k="color" values={opts.color} list={list} toggle={toggle} />}
      {family !== "swing" && <Checks title="Skirt Pattern" k="skirt" values={opts.skirt} list={list} toggle={toggle} />}
      <Checks title="Pack Count" k="pack" values={opts.pack} list={list} toggle={toggle} fmt={(v) => (v === "1" ? "Single" : `${v}-Pack`)} />
      <Group title="Availability">
        <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-glow" checked={get("stock") === "1"} onChange={(e) => set({ stock: e.target.checked ? "1" : null })} />In stock only</label>
      </Group>
    </div>
  );

  return (
    <div className="container-x py-10">
      <div className="flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-center sm:justify-between">
        <form role="search" className="relative w-full sm:max-w-sm" onSubmit={(e) => { e.preventDefault(); set({ q: new FormData(e.currentTarget).get("q") as string }); }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <label htmlFor="shop-q" className="sr-only">Search products</label>
          <input id="shop-q" name="q" defaultValue={get("q")} placeholder="Search jigs…" className="input pl-9" />
        </form>
        <div className="flex items-center gap-2">
          <button onClick={() => setDrawer(true)} className="btn-ghost h-11 text-base lg:hidden"><SlidersHorizontal className="h-4 w-4" />Filters{activeCount ? ` (${activeCount})` : ""}</button>
          <label htmlFor="sort" className="sr-only">Sort</label>
          <select id="sort" value={get("sort") || "featured"} onChange={(e) => set({ sort: e.target.value })} className="input h-11 w-auto">
            <option value="featured">Featured</option><option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option><option value="newest">Newest</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-28">{Filters}{activeCount > 0 && <button onClick={() => router.replace(`${path}${category ? `?category=${category}` : ""}`)} className="mt-6 text-sm font-semibold text-deep hover:underline">Clear all filters</button>}</div>
        </aside>
        <div>
          <p className="mb-4 text-sm text-muted" aria-live="polite">{filtered.length} {filtered.length === 1 ? "product" : "products"}</p>
          {visible.length ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{visible.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 3} />)}</div>
          ) : (
            <div className="rounded-lg border border-dashed border-zinc-300 p-12 text-center">
              <p className="h-display text-3xl">No jigs match those filters.</p>
              <p className="mt-2 text-muted">{products.length ? "Try removing a filter or two." : "Our catalog is being finalized. Check back soon or start a custom build."}</p>
              <button onClick={() => router.replace(path)} className="btn-dark mt-5">Reset</button>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button key={n} onClick={() => { set({ page: String(n) }); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-current={n === page ? "page" : undefined}
                  className={`h-10 w-10 rounded-md border font-semibold ${n === page ? "border-glow bg-glow text-white" : "border-line hover:border-glow"}`}>{n}</button>
              ))}
            </nav>
          )}
        </div>
      </div>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div className="fixed inset-0 z-[70] bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.div role="dialog" aria-modal="true" aria-label="Filters" className="fixed inset-y-0 left-0 z-[70] flex w-[88%] max-w-sm flex-col bg-white"
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
              <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="h-display text-2xl">Filters</h2><button onClick={() => setDrawer(false)} aria-label="Close filters"><X /></button></div>
              <div className="flex-1 overflow-y-auto p-5">{Filters}</div>
              <div className="border-t border-line p-4"><button onClick={() => setDrawer(false)} className="btn-primary w-full">Show {filtered.length} results</button></div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset><legend className="mb-2 font-display text-lg font-bold uppercase tracking-wide">{title}</legend><div className="space-y-1.5">{children}</div></fieldset>;
}
function Radio({ name, label, checked, onChange }: { name: string; label: string; checked: boolean; onChange: () => void }) {
  return <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="radio" name={name} checked={checked} onChange={onChange} className="h-4 w-4 accent-glow" />{label}</label>;
}
function Checks({ title, k, values, list, toggle, fmt = (v) => v }: { title: string; k: string; values: string[]; list: (k: string) => string[]; toggle: (k: string, v: string) => void; fmt?: (v: string) => string }) {
  if (values.length < 1) return null;
  return (
    <Group title={title}>
      {values.map((v) => <label key={v} className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-glow" checked={list(k).includes(v)} onChange={() => toggle(k, v)} />{fmt(v)}</label>)}
    </Group>
  );
}
