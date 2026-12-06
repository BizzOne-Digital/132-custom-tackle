import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/shared/PageHero";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { BaitProfile } from "@/models";
import { IMG } from "@/config/images";

export const dynamic = "force-dynamic";
export const metadata = { title: "Wilmington Baitworks" };

/** Optional page — behind admin feature flag. */
export default async function BaitworksPage() {
  const s = await getSettings();
  if (!s.features.wilmingtonBaitworks) notFound();
  let profiles: { _id: unknown; name?: string | null; image?: string | null; sizes: string[]; colors: string[] }[] = [];
  if (isDbConfigured()) { await connectDB(); profiles = await BaitProfile.find({ published: true }).lean(); }
  return (
    <>
      <PageHero title="Wilmington" accent="Baitworks." sub="Soft-plastic bait profiles built to pair with 132 jigs." image={IMG.baitworks} />
      <section className="container-x grid gap-5 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {profiles.map((p) => (
          <article key={String(p._id)} className="card overflow-hidden">
            <div className="relative aspect-[4/3] bg-off">{p.image && <Image src={p.image} alt={p.name ?? ""} fill sizes="400px" className="object-cover" />}</div>
            <div className="p-5"><h2 className="h-display text-2xl">{p.name}</h2><p className="text-sm text-muted">Sizes: {p.sizes.join(", ")}</p><p className="text-sm text-muted">Colors: {p.colors.join(", ")}</p></div>
          </article>
        ))}
        {!profiles.length && <p className="text-muted">Profiles coming soon.</p>}
      </section>
      {s.features.buildABait && <div className="pb-16 text-center"><Link href="/build-a-bait" className="btn-primary">Build a Bait</Link></div>}
    </>
  );
}
