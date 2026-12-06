"use client";
import { CheckCircle2 } from "lucide-react";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { Honeypot, formToObject } from "./Field";

export function NewsletterForm() {
  const { submit, loading, done } = useFormSubmit("/api/forms/newsletter");
  if (done) return <p className="flex items-center gap-2 text-lg font-semibold"><CheckCircle2 className="text-glow" />{done}</p>;
  return (
    <form className="relative" onSubmit={async (e) => {
      e.preventDefault(); const f = formToObject(e.currentTarget);
      await submit({ email: f.email, consent: f.consent === "on", website_hp: f.website_hp });
    }}>
      <Honeypot />
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="nl-email" className="sr-only">Email address</label>
        <input id="nl-email" name="email" type="email" required placeholder="Your email address" className="input h-14 flex-1 border-0 text-base" />
        <button disabled={loading} className="btn h-14 bg-ink px-8 text-white hover:bg-black">{loading ? "Subscribing…" : "Subscribe"}</button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-sm text-purple-100">
        <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-glow" />
        I agree to receive emails from 132 Custom Tackle. Unsubscribe anytime. We never sell your information.
      </label>
    </form>
  );
}
