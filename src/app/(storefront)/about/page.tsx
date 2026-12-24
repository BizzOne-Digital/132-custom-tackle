import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/shared/Reveal";
import { BrushSwoosh } from "@/components/shared/Brush";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "About 132", description: "132 Custom Tackle is an independent tackle brand from Wilmington, California.", alternates: { canonical: "/about" } };

const blocks = [
  { t: "Our Story", d: "132 Custom Tackle is an independent tackle brand from Wilmington, California. We make affordable jigs for the waters we fish around LA Harbor and along the SoCal coast.", img: IMG.harborAngler },
  { t: "Built in Wilmington", d: "Cranes, containers, breakwalls and rock — this is home water. Our jigs are shaped by the harbor and the coastline we fish.", img: IMG.wilmingtonMono },
  { t: "Designed for the Waters We Fish", d: "We build custom jigs for the waters we fish in Southern California, from rocky shorelines to harbor docks and kelp beds.", img: IMG.shoreFishing },
  { t: "Affordable Tackle", d: "Good tackle shouldn't break the bank. We keep our jigs priced so you can fish them hard and not worry about the snag.", img: IMG.community },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Built Local." accent="Fished Everywhere." sub="An independent tackle brand from Wilmington, California." image={IMG.aboutHero} />
      <div className="bg-white">
        {blocks.map((b, i) => (
          <section key={b.t} className={`grid lg:grid-cols-2 ${i % 2 ? "bg-off" : ""}`}>
            <div className={`relative min-h-[300px] ${i % 2 ? "lg:order-2" : ""}`}><Image src={b.img} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
            <Reveal dir={i % 2 ? "left" : "right"} className="flex flex-col justify-center p-8 sm:p-14">
              <h2 className="h-display text-4xl sm:text-5xl">{b.t}</h2>
              <BrushSwoosh className="mt-2 h-4 w-36" />
              <p className="mt-5 max-w-lg text-lg text-zinc-600">{b.d}</p>
            </Reveal>
          </section>
        ))}
        <section className="bg-ink py-16 text-white">
          <div className="container-x grid gap-8 md:grid-cols-3">
            {[["Working with Local Anglers", "We work with local anglers to help people find the right setup for the water they fish."],
              ["Bait Maker & Shop Partnerships", "We partner with bait makers and independent tackle shops — see Wholesale / Dealers."],
              ["Our Fishing Community", "Follow along on Instagram and share your catches with the fishing community."]].map(([t, d]) => (
              <Reveal key={t} className="border-l-2 border-glow pl-5"><h3 className="font-display text-2xl font-bold uppercase">{t}</h3><p className="mt-2 text-zinc-400">{d}</p>{t === "Our Fishing Community" && <Link href="/submit-your-catch" className="btn-primary mt-4 h-11 text-base">Submit Your Catch</Link>}</Reveal>
            ))}
          </div>
        </section>
        <section className="py-20 text-center">
          <h2 className="h-brush text-5xl sm:text-7xl">Built Local. <span className="text-deep">Fished Everywhere.</span></h2>
          <div className="mt-8 flex justify-center gap-3"><Link href="/shop" className="btn-primary">Shop Jigs</Link><Link href="/build-your-jig" className="btn-dark">Build Your Jig</Link></div>
        </section>
      </div>
    </>
  );
}
