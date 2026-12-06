import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/shared/PageHero";
import { CustomColorForm } from "@/components/forms/Forms";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/shared/Reveal";
import { getFinishes } from "@/services/content";
import { IMG, FINISH_EXAMPLES } from "@/config/images";

export const metadata: Metadata = { title: "Custom Colors", description: "Specialty finishes, color matching and custom colorways. Request a custom jig color quote.", alternates: { canonical: "/custom-colors" } };


export default async function CustomColorsPage() {
  const finishes = await getFinishes();
  return (
    <>
      <PageHero title="Color Outside" accent="the Lines." sub="Specialty finishes, color matches and completely new colorways — built for your water." image={IMG.customColorsHero} />
      <section className="container-x py-16">
        <SectionHeading title="Finish Gallery" sub={finishes.length ? "Specialty finishes we've produced. Every custom color is quote-only." : "Example specialty finishes. Every custom color is quote-only."} />
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {finishes.length ? finishes.map((f) => (
            <Reveal key={f.id} className="group overflow-hidden rounded-lg bg-ink">
              <div className="relative aspect-square"><Image src={f.image} alt={f.title} fill sizes="300px" className="object-cover transition-transform duration-500 group-hover:scale-110" /></div>
              <p className="p-3 font-display text-lg font-bold text-white">{f.title}</p>
            </Reveal>
          )) : FINISH_EXAMPLES.map(([n, src]) => (
            <Reveal key={n} className="group overflow-hidden rounded-lg bg-ink">
              <div className="relative aspect-square bg-white"><Image src={src} alt={`${n} finish example`} fill sizes="300px" className="object-contain p-2 transition-transform duration-500 group-hover:scale-105" /></div>
              <p className="p-3 font-display text-lg font-bold text-white">{n}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">Specialty finishes are separate from stocked builder colors and are not available for instant checkout.</p>
      </section>
      <section className="bg-off py-16">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeading title="Request a Custom Quote" />
            <ol className="mt-8 space-y-5">
              {[["Tell us your vision", "Describe the color, finish or reference you want matched."], ["We review it", "We'll confirm feasibility, options and a quote."], ["Approve & build", "Once approved, we build your colorway."]].map(([t, d], i) => (
                <li key={t} className="flex gap-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-glow font-display text-xl font-bold text-white">{i + 1}</span><div><p className="font-display text-xl font-bold uppercase">{t}</p><p className="text-sm text-muted">{d}</p></div></li>
              ))}
            </ol>
          </div>
          <div className="card p-6 sm:p-8"><CustomColorForm /></div>
        </div>
      </section>
    </>
  );
}
