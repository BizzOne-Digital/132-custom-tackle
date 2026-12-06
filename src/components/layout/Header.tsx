"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, Search, ShoppingCart, X, Wrench } from "lucide-react";
import { NAV, SHOP_LINKS } from "@/config/site";
import { Logo } from "@/components/shared/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { InstagramIcon } from "./Icons";

export function Header({ logo, shopKeys, instagramUrl }: { logo: string; shopKeys: string[]; instagramUrl: string }) {
  const path = usePathname();
  const { count, setOpen, ready } = useCart();
  const [mobile, setMobile] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [mShop, setMShop] = useState(false);
  const [search, setSearch] = useState(false);
  const shopLinks = SHOP_LINKS.filter((l) => l.key === "all" || shopKeys.includes(l.key));
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => { setMobile(false); setShopOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = mobile ? "hidden" : ""; }, [mobile]);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink/95 text-white backdrop-blur">
      <div className="container-x flex h-[72px] items-center gap-4 lg:h-[84px]">
        <Logo src={logo} className="h-12 w-auto lg:h-16" priority />
        <nav aria-label="Main" className="ml-4 hidden flex-1 items-center justify-center xl:flex">
          <ul className="flex items-center gap-0.5 2xl:gap-2">
            {NAV.map((n) => (
              <li key={n.href} className="relative"
                onMouseEnter={() => { if ("dropdown" in n) { clearTimeout(t.current); setShopOpen(true); } }}
                onMouseLeave={() => { if ("dropdown" in n) t.current = setTimeout(() => setShopOpen(false), 150); }}>
                {"dropdown" in n ? (
                  <button type="button" aria-expanded={shopOpen} aria-haspopup="true" onClick={() => setShopOpen((o) => !o)}
                    className={`relative flex items-center gap-1 px-2.5 py-2 font-display text-[17px] font-semibold tracking-wide transition-colors hover:text-glow ${active(n.href) ? "text-glow" : ""}`}>
                    {n.label}<ChevronDown className={`h-4 w-4 transition-transform ${shopOpen ? "rotate-180" : ""}`} />
                  </button>
                ) : (
                  <Link href={n.href} aria-current={active(n.href) ? "page" : undefined}
                    className={`relative block px-2.5 py-2 font-display text-[17px] font-semibold tracking-wide whitespace-nowrap transition-colors hover:text-glow ${active(n.href) ? "text-glow" : ""}`}>
                    {n.label}
                    {active(n.href) && <motion.span layoutId="nav-underline" className="absolute inset-x-2.5 -bottom-0.5 h-[3px] rounded bg-glow shadow-[0_0_10px_#A855F7]" />}
                  </Link>
                )}
                {"dropdown" in n && (
                  <AnimatePresence>
                    {shopOpen && (
                      <motion.ul initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full mt-2 w-72 overflow-hidden rounded-lg border border-glow/40 bg-ink-2 py-2 shadow-[0_20px_60px_-10px_rgba(168,85,247,.45)]">
                        {shopLinks.map((l) => (
                          <li key={l.href}><Link href={l.href} className="block px-4 py-2.5 font-display text-lg font-semibold hover:bg-glow/15 hover:text-glow">{l.label}</Link></li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2 xl:ml-0">
          <button onClick={() => setSearch(true)} aria-label="Search products" className="grid h-11 w-11 place-items-center rounded-md hover:text-glow"><Search className="h-6 w-6" /></button>
          <button onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`} className="relative grid h-11 w-11 place-items-center rounded-md hover:text-glow">
            <ShoppingCart className="h-6 w-6" />
            {ready && count > 0 && <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-glow px-1 text-[11px] font-bold">{count}</span>}
          </button>
          <button onClick={() => setMobile(true)} aria-label="Open menu" className="grid h-11 w-11 place-items-center rounded-md xl:hidden"><Menu className="h-7 w-7" /></button>
        </div>
      </div>

      {/* Mobile slide-out */}
      <AnimatePresence>
        {mobile && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobile(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label="Menu"
              className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[88%] max-w-sm flex-col bg-ink-2 shadow-2xl"
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}>
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <Logo src={logo} className="h-11 w-auto" />
                <button onClick={() => setMobile(false)} aria-label="Close menu" className="grid h-11 w-11 place-items-center"><X className="h-7 w-7" /></button>
              </div>
              <div className="grid grid-cols-2 gap-3 p-5">
                <Link href="/shop" className="btn-primary h-12 text-base">Shop Jigs</Link>
                <Link href="/build-your-jig" className="btn-outline h-12 text-base"><Wrench className="h-4 w-4" />Build</Link>
              </div>
              <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 pb-6">
                {NAV.map((n) => "dropdown" in n ? (
                  <div key={n.href}>
                    <button onClick={() => setMShop((o) => !o)} aria-expanded={mShop} className="flex w-full items-center justify-between rounded-md px-3 py-3.5 font-display text-2xl font-bold uppercase">
                      Shop <ChevronDown className={`h-5 w-5 transition-transform ${mShop ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {mShop && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                          {shopLinks.map((l) => <Link key={l.href} href={l.href} className="block border-l-2 border-glow/50 py-2.5 pl-6 font-display text-lg text-zinc-300 hover:text-glow">{l.label}</Link>)}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link key={n.href} href={n.href} className={`block rounded-md px-3 py-3.5 font-display text-2xl font-bold uppercase ${active(n.href) ? "text-glow" : ""}`}>{n.label}</Link>
                ))}
              </nav>
              <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border-t border-white/10 px-6 py-4 text-zinc-300"><InstagramIcon /> Follow the 132 community</a>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </header>
  );
}

function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] bg-black/80 p-4 pt-24" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.form role="search" onClick={(e) => e.stopPropagation()} initial={{ y: -20 }} animate={{ y: 0 }}
            onSubmit={(e) => { e.preventDefault(); onClose(); router.push(`/shop?q=${encodeURIComponent(q)}`); }}
            className="mx-auto flex max-w-2xl items-center gap-3 rounded-lg border border-glow/50 bg-ink-2 p-2 shadow-[0_0_60px_-10px_#A855F7]">
            <Search className="ml-2 h-6 w-6 text-glow" />
            <label htmlFor="site-search" className="sr-only">Search jigs</label>
            <input id="site-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jigs, weights, colors…" className="h-12 flex-1 bg-transparent text-lg text-white outline-none placeholder:text-zinc-500" />
            <button className="btn-primary h-11 text-base">Search</button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
