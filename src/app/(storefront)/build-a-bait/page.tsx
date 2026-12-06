import { notFound } from "next/navigation";
import { getSettings } from "@/lib/settings";
import { PageHero } from "@/components/shared/PageHero";
import { IMG } from "@/config/images";

export const dynamic = "force-dynamic";
export const metadata = { title: "Build a Bait" };

/** Optional configurator — architecture prepared (BaitProfile model), hidden until scope approval. */
export default async function BuildABaitPage() {
  const s = await getSettings();
  if (!s.features.buildABait) notFound();
  return (
    <>
      <PageHero title="Build a" accent="Bait." sub="Profile → size → color → pack → quantity." image={IMG.baitworks} />
      <section className="container-x py-14 text-center text-muted">Bait configurator will activate once approved bait profiles and inventory are loaded.</section>
    </>
  );
}
