import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { getPage } from "@/services/content";
import { getSettings } from "@/lib/settings";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "Shipping & Returns", alternates: { canonical: "/shipping-returns" } };

const TOPICS = ["Shipping Destinations", "Shipping Methods", "Shipping Rates", "Processing Times", "Order Tracking", "Returns", "Exchanges", "Damaged Products", "Incorrect Orders", "Custom Order Policy"];

export default async function ShippingPage() {
  const [page, s] = await Promise.all([getPage("shipping-returns"), getSettings()]);
  const sections = page?.sections ?? [];
  return (
    <>
      <PageHero title="Shipping &" accent="Returns." image={IMG.shippingHero} />
      <section className="container-x grid max-w-6xl gap-10 py-14 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Sections" className="hidden lg:block"><ul className="sticky top-28 space-y-1 text-sm">{(sections.length ? sections.map((x) => x.title) : TOPICS).map((t) => <li key={t}><a href={`#${slug(t)}`} className="block rounded px-3 py-1.5 hover:bg-off hover:text-deep">{t}</a></li>)}</ul></nav>
        <div className="space-y-8">
          {sections.length ? sections.map((x) => (
            <article key={x.title} id={slug(x.title)} className="scroll-mt-28"><h2 className="h-display text-3xl">{x.title}</h2><p className="mt-2 whitespace-pre-line text-zinc-700">{x.body}</p></article>
          )) : (
            <div className="rounded-xl border border-dashed border-zinc-300 p-8">
              <h2 className="h-display text-3xl">Policies Coming Soon</h2>
              <p className="mt-2 text-zinc-600">Our shipping and returns policies are being finalized. For any question about an order, please contact us.</p>
            </div>
          )}
          <article id="contact-information" className="card p-6"><h2 className="h-display text-2xl">Contact Information</h2><p className="mt-2 text-zinc-700">Email <a className="font-semibold text-deep" href={`mailto:${s.contact.email}`}>{s.contact.email}</a> or call {s.contact.phone}. You can also <Link href="/track-order" className="font-semibold text-deep">track an order</Link>.</p></article>
        </div>
      </section>
    </>
  );
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
