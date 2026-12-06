import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { getFaqs } from "@/services/content";
import { FaqList } from "./FaqList";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "FAQ", description: "Answers about 132 Custom Tackle jigs, hooks, colors, ordering and wholesale.", alternates: { canonical: "/faq" } };

export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <>
      <PageHero title="Questions?" accent="Answered." image={IMG.faqHero} />
      <section className="container-x max-w-4xl py-14">
        {faqs.length ? <FaqList faqs={faqs} /> : <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-muted">Our FAQ is being finalized.</p>}
        <p className="mt-8 text-center text-muted">Still have a question? <Link href="/contact" className="font-semibold text-deep hover:underline">Contact us</Link>.</p>
      </section>
    </>
  );
}
