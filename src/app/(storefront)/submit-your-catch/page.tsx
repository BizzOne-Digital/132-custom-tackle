import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { CatchSubmitForm } from "@/components/forms/Forms";
import { IMG } from "@/config/images";

export const metadata: Metadata = {
  title: "Submit Your Catch",
  description: "Share your catch with the 132 Custom Tackle fishing community. Approved photos are shown in the public gallery.",
  alternates: { canonical: "/submit-your-catch" },
};

export default function SubmitCatchPage() {
  return (
    <>
      <PageHero title="Submit Your" accent="Catch." sub="Share your catch with the fishing community. Approved photos appear in the gallery on our website." image={IMG.community} />
      <section className="container-x max-w-3xl py-16">
        <div className="card p-6 sm:p-8"><CatchSubmitForm /></div>
      </section>
    </>
  );
}
