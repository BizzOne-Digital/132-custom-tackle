"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Package, Tags, Layers, Wrench, Anchor, Grid3x3, Palette, Scissors, Boxes, ShoppingBag, Printer, Brush, Image as ImageIcon, BookOpen, Inbox, Store, Mail, Percent, Sparkles, Handshake, Home, FileText, Images, HelpCircle, Truck, Receipt, AtSign, Users, Settings, FlaskConical, UserCog, Menu, X, LogOut, ClipboardCheck } from "lucide-react";

const NAV: [string, { href: string; label: string; icon: React.ElementType }[]][] = [
  ["Overview", [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }, { href: "/admin/launch", label: "Launch Checklist", icon: ClipboardCheck }]],
  ["Catalog", [
    { href: "/admin/r/products", label: "Products", icon: Package }, { href: "/admin/r/categories", label: "Categories", icon: Tags },
    { href: "/admin/r/variants", label: "Product Variants", icon: Layers }, { href: "/admin/inventory", label: "Inventory", icon: Boxes },
    { href: "/admin/r/products?f.collections=limited-drops", label: "Limited Drops", icon: Sparkles }, { href: "/admin/r/products?f.collections=collab-packs", label: "Collaboration Packs", icon: Handshake },
  ]],
  ["Jig Builder", [
    { href: "/admin/builder", label: "Jig Builder", icon: Wrench }, { href: "/admin/r/weights", label: "Weights", icon: Grid3x3 },
    { href: "/admin/r/hook-models", label: "Hook Models", icon: Anchor }, { href: "/admin/compat", label: "Hook Compatibility", icon: Grid3x3 },
    { href: "/admin/r/colors", label: "Color Library", icon: Palette }, { href: "/admin/r/skirts", label: "Skirt Patterns", icon: Scissors }, { href: "/admin/r/packs", label: "Pack Options", icon: Boxes },
  ]],
  ["Orders", [{ href: "/admin/orders", label: "Orders", icon: ShoppingBag }, { href: "/admin/orders?status=paid", label: "Production Orders", icon: Printer }, { href: "/admin/r/discounts", label: "Discount Codes", icon: Percent }]],
  ["Inbox", [
    { href: "/admin/r/custom-color-requests", label: "Custom Color Requests", icon: Brush }, { href: "/admin/r/wholesale", label: "Wholesale Inquiries", icon: Store },
    { href: "/admin/r/contact", label: "Contact Messages", icon: Inbox }, { href: "/admin/r/subscribers", label: "Newsletter", icon: Mail },
  ]],
  ["Fit Index", [{ href: "/admin/r/fit-index", label: "Fit Index", icon: BookOpen }, { href: "/admin/r/fit-index?f.status=pending", label: "Pending Submissions", icon: FlaskConical }]],
  ["Content", [
    { href: "/admin/settings?tab=home", label: "Homepage Content", icon: Home }, { href: "/admin/r/pages", label: "Page Content", icon: FileText },
    { href: "/admin/r/gallery", label: "Fishing Gallery", icon: Images }, { href: "/admin/r/finishes", label: "Finish Gallery", icon: ImageIcon }, { href: "/admin/r/faq", label: "FAQ", icon: HelpCircle },
  ]],
  ["Settings", [
    { href: "/admin/settings?tab=shipping", label: "Shipping", icon: Truck }, { href: "/admin/settings?tab=tax", label: "Tax", icon: Receipt },
    { href: "/admin/settings?tab=email", label: "Email", icon: AtSign }, { href: "/admin/settings?tab=site", label: "Website Settings", icon: Settings },
    { href: "/admin/r/bait-profiles", label: "Baitworks (Optional)", icon: Users }, { href: "/admin/account", label: "Admin Account", icon: UserCog },
  ]],
];

export function Sidebar({ email }: { email: string }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV.map(([g, items]) => (
        <div key={g}>
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{g}</p>
          {items.map((i) => {
            const base = i.href.split("?")[0]; const on = base === "/admin" ? path === "/admin" : path.startsWith(base) && !i.href.includes("?");
            return <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className={`flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm ${on ? "bg-glow text-white" : "text-zinc-300 hover:bg-white/5 hover:text-white"}`}><i.icon className="h-4 w-4" />{i.label}</Link>;
          })}
        </div>
      ))}
    </nav>
  );
  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-[#1c1c1f] px-4 py-3 text-white lg:hidden">
        <span className="font-display text-xl font-bold">132 ADMIN</span><button onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
      </div>
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#1c1c1f] text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" className="font-display text-2xl font-extrabold tracking-wide">132 <span className="text-glow">ADMIN</span></Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
        </div>
        {nav}
        <div className="border-t border-white/10 p-4 text-xs text-zinc-400">
          <p className="truncate">{email}</p>
          <div className="mt-2 flex justify-between">
            <a href="/" target="_blank" className="hover:text-white">View site ↗</a>
            <button onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); window.location.href = "/admin/login"; }} className="flex items-center gap-1 hover:text-white"><LogOut className="h-3.5 w-3.5" />Sign out</button>
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
    </>
  );
}
