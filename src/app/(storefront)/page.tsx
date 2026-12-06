import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { BenefitsStrip, CategoryBanners, BuilderPromo, CustomColorsPromo, BuiltInWilmington, FitIndexPromo, WholesalePromo, NewsletterSection } from "@/components/home/Sections";
import { CommunityGallery } from "@/components/home/Gallery";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { ProductCard } from "@/components/products/ProductCard";
import { BrushSwoosh } from "@/components/shared/Brush";
import { Stagger, StaggerItem } from "@/components/shared/Reveal";
import { getSettings } from "@/lib/settings";
import { getCatalog } from "@/services/catalog";
import { getGallery } from "@/services/content";

export default async function Home() {
  const [s, catalog, gallery] = await Promise.all([getSettings(), getCatalog(), getGallery()]);
  const picks = [...catalog].sort((a, b) => Number(b.featured) - Number(a.featured)).filter((p) => p.inStock).slice(0, 4);
  return (
    <>
      <Hero h={s.hero} />
      <BenefitsStrip />
      <CategoryBanners />

      <section className="bg-off py-16">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <h2 className="h-display text-5xl italic text-deep sm:text-6xl">Popular Picks</h2>
                <BrushSwoosh className="h-4 w-44" />
              </div>
              <p className="pb-2 font-display text-lg font-semibold text-deep sm:text-xl">Swing Jig 3-packs from $6.49. Weedless Swim Jigs from $6.99.</p>
            </div>
            <Link href="/shop" className="inline-flex items-center gap-1 font-display text-lg font-bold uppercase text-ink hover:text-deep">Shop All <ArrowRight className="h-5 w-5" /></Link>
          </div>
          {picks.length ? (
            <Stagger className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {picks.map((p, i) => <StaggerItem key={p.id}><ProductCard p={p} priority={i < 2} /></StaggerItem>)}
            </Stagger>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center">
              <p className="h-display text-2xl">New jigs are dropping soon.</p>
              <p className="mt-2 text-muted">Sign up below to be first to know, or start a custom build.</p>
              <Link href="/build-your-jig" className="btn-primary mt-5">Build Your Jig</Link>
            </div>
          )}
        </div>
      </section>

      <BuilderPromo />
      <CustomColorsPromo />
      <BuiltInWilmington />
      <FitIndexPromo />
      <CommunityGallery images={gallery} instagramUrl={s.contact.instagramUrl} />
      <WholesalePromo />
      <NewsletterSection><NewsletterForm /></NewsletterSection>
    </>
  );
}
