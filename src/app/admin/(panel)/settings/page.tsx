"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api, PageTitle } from "@/components/admin/api";
import { LocalImageField } from "@/components/admin/LocalImageField";
import type { SiteSettingsData } from "@/config/site";

const TABS = [["home", "Homepage"], ["site", "Website"], ["shipping", "Shipping"], ["tax", "Tax"], ["email", "Email"], ["features", "Features & Checkout"]] as const;

function Settings() {
  const sp = useSearchParams(); const router = useRouter(); const tab = sp.get("tab") ?? "home";
  const [s, setS] = useState<SiteSettingsData | null>(null);
  useEffect(() => { api<{ settings: SiteSettingsData }>("/api/admin/settings").then((j) => j && setS(j.settings)); }, []);
  if (!s) return <div className="skeleton h-96" />;
  const set = <K extends keyof SiteSettingsData>(k: K, v: Partial<SiteSettingsData[K]>) => setS({ ...s, [k]: { ...(s[k] as object), ...v } });
  const T = ({ label, value, onChange, area }: { label: string; value: string; onChange: (v: string) => void; area?: boolean }) => (
    <div><label className="label">{label}</label>{area ? <textarea value={value} onChange={(e) => onChange(e.target.value)} className="textarea" /> : <input value={value} onChange={(e) => onChange(e.target.value)} className="input" />}</div>
  );
  return (
    <div>
      <PageTitle title="Settings"><button onClick={async () => { const j = await api<{ settings: SiteSettingsData }>("/api/admin/settings", "PUT", s); if (j) { setS(j.settings); toast.success("Saved — live on the site"); } }} className="btn-primary h-10 text-base"><Save className="h-4 w-4" />Save</button></PageTitle>
      <div className="mb-6 flex flex-wrap gap-1 border-b border-line">{TABS.map(([k, l]) => <button key={k} onClick={() => router.replace(`/admin/settings?tab=${k}`)} className={`px-4 py-2 text-sm font-semibold ${tab === k ? "border-b-2 border-glow text-deep" : "text-muted"}`}>{l}</button>)}</div>
      <div className="grid gap-5 rounded-lg border border-line bg-white p-6 md:grid-cols-2">
        {tab === "home" && <>
          <T label="Hero line 1" value={s.hero.line1} onChange={(v) => set("hero", { line1: v })} />
          <T label="Hero line 2" value={s.hero.line2} onChange={(v) => set("hero", { line2: v })} />
          <div className="md:col-span-2"><T area label="Hero description" value={s.hero.description} onChange={(v) => set("hero", { description: v })} /></div>
          <T label="Tagline" value={s.hero.tagline} onChange={(v) => set("hero", { tagline: v })} />
          <T label="Tagline accent" value={s.hero.taglineAccent} onChange={(v) => set("hero", { taglineAccent: v })} />
          <LocalImageField label="Hero image — desktop (2400×1200)" folder="pages" value={s.hero.image} onChange={(v) => set("hero", { image: v })} />
          <LocalImageField label="Hero image — mobile (1080×1600)" folder="pages" value={s.hero.mobileImage} onChange={(v) => set("hero", { mobileImage: v })} />
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="accent-glow" checked={s.announcement.enabled} onChange={(e) => set("announcement", { enabled: e.target.checked })} />Show announcement bar</label><span />
          <T label="Announcement — left" value={s.announcement.left} onChange={(v) => set("announcement", { left: v })} />
          <T label="Announcement — center" value={s.announcement.center} onChange={(v) => set("announcement", { center: v })} />
          <p className="text-xs text-amber-700 md:col-span-2">Do not advertise free shipping or delivery guarantees until the client approves them.</p>
        </>}
        {tab === "site" && <>
          <T label="Contact email" value={s.contact.email} onChange={(v) => set("contact", { email: v })} />
          <T label="Phone" value={s.contact.phone} onChange={(v) => set("contact", { phone: v })} />
          <T label="Location" value={s.contact.location} onChange={(v) => set("contact", { location: v })} />
          <T label="Instagram handle" value={s.contact.instagram} onChange={(v) => set("contact", { instagram: v })} />
          <div className="md:col-span-2"><T label="Instagram URL" value={s.contact.instagramUrl} onChange={(v) => set("contact", { instagramUrl: v })} /></div>
          <T label="SEO title" value={s.seo.title} onChange={(v) => set("seo", { title: v })} />
          <T label="SEO description" value={s.seo.description} onChange={(v) => set("seo", { description: v })} />
          <div className="md:col-span-2"><LocalImageField label="Logo (original client logo — do not recolor)" folder="misc" value={s.logo} onChange={(v) => setS({ ...s, logo: v })} /></div>
        </>}
        {tab === "shipping" && <div className="space-y-3 md:col-span-2">
          <p className="text-sm text-muted">Add only client-approved methods and rates. Checkout stays blocked until at least one method is active.</p>
          {s.shipping.methods.map((m, i) => (
            <div key={i} className="grid items-end gap-2 sm:grid-cols-[1fr_2fr_1fr_auto_auto]">
              <T label="Key" value={m.key} onChange={(v) => set("shipping", { methods: s.shipping.methods.map((x, j) => (j === i ? { ...x, key: v } : x)) })} />
              <T label="Label" value={m.label} onChange={(v) => set("shipping", { methods: s.shipping.methods.map((x, j) => (j === i ? { ...x, label: v } : x)) })} />
              <div><label className="label">Rate ($)</label><input type="number" step="0.01" value={(m.rateCents / 100).toFixed(2)} onChange={(e) => set("shipping", { methods: s.shipping.methods.map((x, j) => (j === i ? { ...x, rateCents: Math.round(Number(e.target.value) * 100) } : x)) })} className="input" /></div>
              <label className="flex h-11 items-center gap-1 text-sm"><input type="checkbox" className="accent-glow" checked={m.active} onChange={(e) => set("shipping", { methods: s.shipping.methods.map((x, j) => (j === i ? { ...x, active: e.target.checked } : x)) })} />Active</label>
              <button onClick={() => set("shipping", { methods: s.shipping.methods.filter((_, j) => j !== i) })} className="h-11 px-2" aria-label="Remove method"><Trash2 className="h-4 w-4 text-muted" /></button>
            </div>
          ))}
          <button onClick={() => set("shipping", { methods: [...s.shipping.methods, { key: "", label: "", rateCents: 0, active: false }] })} className="btn-ghost h-9 text-sm"><Plus className="h-4 w-4" />Add method</button>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="accent-glow" checked={s.shipping.approved} onChange={(e) => set("shipping", { approved: e.target.checked })} />Shipping rates approved by client</label>
        </div>}
        {tab === "tax" && <>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="accent-glow" checked={s.tax.enabled} onChange={(e) => set("tax", { enabled: e.target.checked })} />Charge sales tax</label>
          <div><label className="label">Tax rate (%)</label><input type="number" step="0.001" value={s.tax.ratePercent} onChange={(e) => set("tax", { ratePercent: Number(e.target.value) })} className="input" /></div>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="accent-glow" checked={s.tax.approved} onChange={(e) => set("tax", { approved: e.target.checked })} />Tax configuration approved (confirm with client / accountant)</label>
          <p className="text-xs text-muted md:col-span-2">A single flat rate is applied to the discounted subtotal. For multi-state nexus, connect a tax provider after approval.</p>
        </>}
        {tab === "email" && <div className="text-sm md:col-span-2">
          <p>SMTP is configured via environment variables (never stored in the database): <code>SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, FROM_EMAIL, ADMIN_NOTIFICATION_EMAIL</code>.</p>
          <p className="mt-2 text-muted">If they're not set, orders and submissions still save and are marked <b>email unavailable</b>. Check the dashboard for current status.</p>
        </div>}
        {tab === "features" && <>
          <label className="flex items-center gap-2 text-sm font-semibold md:col-span-2"><input type="checkbox" className="accent-glow" checked={s.checkoutEnabled} onChange={(e) => { if (e.target.checked && !confirm("Enable checkout? Confirm prices, shipping, tax, policies and payment provider are approved by the client.")) return; setS({ ...s, checkoutEnabled: e.target.checked }); }} />Checkout enabled (accept orders)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-glow" checked={s.features.wilmingtonBaitworks} onChange={(e) => set("features", { wilmingtonBaitworks: e.target.checked })} />Wilmington Baitworks page (optional, needs scope approval)</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-glow" checked={s.features.buildABait} onChange={(e) => set("features", { buildABait: e.target.checked })} />Build a Bait page (optional, needs scope approval)</label>
        </>}
      </div>
    </div>
  );
}
export default function Page() { return <Suspense><Settings /></Suspense>; }
