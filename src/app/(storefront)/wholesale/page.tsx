import type { Metadata } from "next";
import { Store, Handshake, Package, FileLock2 } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { WholesaleForm } from "@/components/forms/Forms";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "Wholesale / Dealers", description: "Wholesale, dealer and collaboration opportunities for independent tackle shops and bait makers.", alternates: { canonical: "/wholesale" } };

export default function WholesalePage() {
  const items = [
    { i: Store, t: "Wholesale Opportunities", d: "Stock 132 jigs in your independent tackle shop." },
    { i: Handshake, t: "Bait Maker Partnerships", d: "Pair your soft plastics with the right jig heads." },
    { i: Package, t: "Collaboration Packs", d: "Co-branded packs built around your baits and colors." },
    { i: FileLock2, t: "Private Catalog Requests", d: "Dealer catalogs and pricing are shared privately." },
  ];
  return (
    <>
      <PageHero title="Built for the" accent="Independents." sub="Independent tackle shops, bait makers and dealers — let's build something together." image={IMG.wholesaleHero} />
      <section className="container-x py-16">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x, n) => (
            <Reveal key={x.t} delay={n * 0.06} className="rounded-xl border border-line p-6 transition-all hover:-translate-y-1 hover:border-glow hover:shadow-[0_18px_40px_-20px_rgba(168,85,247,.6)]">
              <x.i className="h-10 w-10 text-glow" strokeWidth={1.6} />
              <h2 className="mt-4 font-display text-2xl font-bold uppercase">{x.t}</h2>
              <p className="mt-2 text-sm text-muted">{x.d}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="bg-off py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <SectionHeading title="Dealer Inquiry" sub="Tell us about your business. We review every inquiry personally and reply directly — dealer pricing is never published on the site." />
          </div>
          <div className="card p-6 sm:p-8"><WholesaleForm /></div>
        </div>
      </section>
    </>
  );
}
