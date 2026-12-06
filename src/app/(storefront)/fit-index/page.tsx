import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { FitSubmitForm } from "@/components/forms/Forms";
import { getFitEntries } from "@/services/content";
import { FitDirectory } from "./FitDirectory";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "Bait & Hook Fit Index", description: "Searchable directory matching soft plastic baits to recommended hook brand, model and size.", alternates: { canonical: "/fit-index" } };

export default async function FitIndexPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const [entries, sp] = await Promise.all([getFitEntries(), searchParams]);
  return (
    <>
      <PageHero title="Find Your" accent="Perfect Fit." sub="A reference library pairing soft plastics with the right hook — from anglers and bait makers, reviewed before publishing." image={IMG.fitHero} />
      <section className="container-x py-12"><FitDirectory entries={entries} initial={sp} /></section>
      <section id="submit" className="scroll-mt-28 bg-off py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading title="Submit a Fit" sub="Bait makers and anglers: share the hook that fits your bait best. Submissions enter review and are never published automatically." />
          <div className="card p-6 sm:p-8"><FitSubmitForm /></div>
        </div>
      </section>
    </>
  );
}
