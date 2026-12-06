import type { Metadata } from "next";
import Link from "next/link";
import { Scale, Anchor, Palette, ShoppingCart } from "lucide-react";
import { getBuilderData } from "@/services/catalog";
import { JigBuilder } from "@/components/builder/JigBuilder";
import { PageHero } from "@/components/shared/PageHero";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "Build Your Jig", description: "Configure a custom football swing jig: choose weight, BKK hook model and size, and stock paint color.", alternates: { canonical: "/build-your-jig" } };

export default async function BuildPage() {
  const data = await getBuilderData();
  return (
    <>
      <PageHero title="Build It" accent="Your Way." sub="Choose your weight. Pick your hook. Select your color. Built from approved, in-stock combinations." image={IMG.buildHero} />
      <div className="container-x py-10">
        {data && data.variants.length ? <JigBuilder data={data} /> : (
          <div className="mx-auto max-w-3xl rounded-2xl border border-line p-10 text-center">
            <div className="mx-auto grid max-w-md grid-cols-4 gap-4">{[Scale, Anchor, Palette, ShoppingCart].map((I, i) => <span key={i} className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-glow"><I className="h-6 w-6 text-glow" /></span>)}</div>
            <h2 className="h-display mt-6 text-4xl">The Jig Builder Opens Soon</h2>
            <p className="mt-3 text-muted">We&apos;re finalizing approved hook, weight and color combinations. Shop ready-made packs now or get notified when the builder goes live.</p>
            <div className="mt-6 flex justify-center gap-3"><Link href="/shop" className="btn-primary">Shop Jigs</Link><Link href="/contact" className="btn-ghost">Contact Us</Link></div>
          </div>
        )}
      </div>
    </>
  );
}
