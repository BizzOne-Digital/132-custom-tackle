import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, Truck } from "lucide-react";
import { getProductBySlug, getCatalog } from "@/services/catalog";
import { ProductView } from "@/components/products/ProductView";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionHeading } from "@/components/shared/SectionHeading";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.seoTitle || p.name, description: p.seoDescription || p.shortDescription,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDescription, images: p.image ? [p.image] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const related = (await getCatalog()).filter((x) => x.id !== p.id && x.family === p.family).slice(0, 4);
  const catLabel = p.family === "swing" ? "Football Swing Jigs" : p.family === "swim" ? "Weedless Football Swim Jigs" : "Shop";

  // Structured data only with accurate, published pricing — no ratings/reviews.
  const prices = p.variants.map((v) => v.priceCents);
  const ld = [{
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.shortDescription, image: p.images.length ? p.images : undefined,
    brand: { "@type": "Brand", name: "132 Custom Tackle" },
    ...(prices.length ? { offers: { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: (Math.min(...prices) / 100).toFixed(2), highPrice: (Math.max(...prices) / 100).toFixed(2), offerCount: prices.length, availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } } : {}),
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE }, { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE}/shop` },
      { "@type": "ListItem", position: 3, name: p.name, item: `${SITE}/shop/${p.slug}` }],
  }];

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="container-x py-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-sm text-muted">
          <Link href="/" className="hover:text-deep">Home</Link><ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-deep">Shop</Link><ChevronRight className="h-3.5 w-3.5" />
          <span className="text-ink">{p.name}</span>
        </nav>
        <ProductView p={p}>
          <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-deep">{catLabel}</p>
          <h1 className="h-display mt-1 text-4xl sm:text-5xl">{p.name}</h1>
          {p.shortDescription && <p className="mt-3 text-lg text-zinc-600">{p.shortDescription}</p>}
          <div className="my-6 h-px bg-line" />
        </ProductView>

        <div className="mt-16 grid gap-10 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <h2 className="h-display text-3xl">Details</h2>
            <div className="prose mt-3 max-w-none whitespace-pre-line text-zinc-700">{p.description || "Full product details coming soon."}</div>
            {p.fits.length > 0 && (
              <div className="mt-10">
                <h2 className="h-display text-3xl">Compatible Baits</h2>
                <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
                  {p.fits.map((f) => <li key={f.id} className="flex justify-between px-4 py-3 text-sm"><span><b>{f.baitMaker}</b> {f.baitModel} · {f.baitLength}</span><span className="text-muted">Hook {f.hookSize}</span></li>)}
                </ul>
                <Link href="/fit-index" className="mt-3 inline-block text-sm font-semibold text-deep hover:underline">Browse the full Fit Index →</Link>
              </div>
            )}
          </section>
          <aside className="space-y-6">
            {p.specs.length > 0 && (
              <div className="card p-5">
                <h2 className="h-display text-2xl">Specifications</h2>
                <dl className="mt-3 divide-y divide-line text-sm">{p.specs.map((s) => <div key={s.label} className="flex justify-between py-2"><dt className="text-muted">{s.label}</dt><dd className="font-medium">{s.value}</dd></div>)}</dl>
              </div>
            )}
            <div className="card flex gap-3 p-5 text-sm"><Truck className="h-6 w-6 shrink-0 text-glow" /><p>Shipping options and rates are shown at checkout. See <Link href="/shipping-returns" className="font-semibold text-deep hover:underline">Shipping & Returns</Link>.</p></div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <SectionHeading title="You May Also Like" />
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
