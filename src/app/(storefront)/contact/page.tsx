import type { Metadata } from "next";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/Forms";
import { InstagramIcon } from "@/components/layout/Icons";
import { getSettings } from "@/lib/settings";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "Contact", description: "Contact 132 Custom Tackle in Wilmington, California.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  const items = [
    { i: Mail, l: "Email", v: s.contact.email, h: `mailto:${s.contact.email}` },
    { i: Phone, l: "Phone", v: s.contact.phone, h: `tel:${s.contact.phone.replace(/[^\d+]/g, "")}` },
    { i: InstagramIcon, l: "Instagram", v: `@${s.contact.instagram}`, h: s.contact.instagramUrl },
    { i: MapPin, l: "Location", v: s.contact.location },
  ];
  return (
    <section className="grid min-h-[80vh] lg:grid-cols-[1fr_1.2fr]">
      <div className="relative isolate overflow-hidden bg-ink p-8 text-white sm:p-14">
        <Image src={IMG.contact} alt="" fill sizes="50vw" className="-z-10 object-cover opacity-50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/60 to-dark-purple/50" />
        <h1 className="h-brush text-5xl sm:text-6xl">Get in <span className="text-glow">Touch.</span></h1>
        <p className="mt-4 max-w-md text-zinc-300">Product questions, orders, custom colors, wholesale or Fit Index — we&apos;re here to help.</p>
        <ul className="mt-10 space-y-6">
          {items.map((x) => (
            <li key={x.l} className="flex items-center gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-glow/60 bg-glow/10"><x.i className="h-5 w-5 text-glow" /></span>
              <div><p className="text-xs uppercase tracking-wider text-zinc-400">{x.l}</p>{x.h ? <a href={x.h} className="break-all text-lg font-semibold hover:text-glow" {...(x.h.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{x.v}</a> : <p className="text-lg font-semibold">{x.v}</p>}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-white p-6 sm:p-14"><h2 className="h-display mb-6 text-4xl">Send a Message</h2><ContactForm /></div>
    </section>
  );
}
