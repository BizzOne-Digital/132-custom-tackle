import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import { InstagramIcon } from "./Icons";
import type { SiteSettingsData } from "@/config/site";

export function Footer({ s }: { s: SiteSettingsData }) {
  const col = "font-display text-xl font-bold uppercase tracking-wide text-white";
  const a = "text-zinc-400 hover:text-glow transition-colors";
  return (
    <footer className="relative bg-ink text-zinc-300">
      <div className="h-1 bg-gradient-to-r from-dark-purple via-glow to-dark-purple" />
      <div className="grunge">
        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Logo src={s.logo} className="h-20 w-auto" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              Independent tackle brand from Wilmington, California. Affordable jigs for the waters we fish around LA Harbor and along the SoCal coast.
            </p>
            <p className="h-brush mt-4 text-xl text-white">Where Predators Become <span className="text-glow">PREY!</span></p>
          </div>
          <div>
            <h3 className={col}>Shop</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link className={a} href="/shop">Shop All</Link></li>
              <li><Link className={a} href="/shop?category=football-swing-jigs">Football Swing Jigs</Link></li>
              <li><Link className={a} href="/shop?category=weedless-football-swim-jigs">Weedless Swim Jigs</Link></li>
              <li><Link className={a} href="/build-your-jig">Build Your Jig</Link></li>
              <li><Link className={a} href="/custom-colors">Custom Colors</Link></li>
              <li><Link className={a} href="/fit-index">Bait & Hook Fit Index</Link></li>
            </ul>
          </div>
          <div>
            <h3 className={col}>Support</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link className={a} href="/faq">FAQ</Link></li>
              <li><Link className={a} href="/shipping-returns">Shipping & Returns</Link></li>
              <li><Link className={a} href="/track-order">Track Order</Link></li>
              <li><Link className={a} href="/contact">Contact</Link></li>
              <li><Link className={a} href="/wholesale">Wholesale / Dealers</Link></li>
              <li><Link className={a} href="/about">About 132</Link></li>
            </ul>
          </div>
          <div>
            <h3 className={col}>Contact</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><a className={`${a} flex items-start gap-2 break-all`} href={`mailto:${s.contact.email}`}><Mail className="mt-0.5 h-4 w-4 shrink-0 text-glow" />{s.contact.email}</a></li>
              <li><a className={`${a} flex items-center gap-2`} href={`tel:${s.contact.phone.replace(/[^\d+]/g, "")}`}><Phone className="h-4 w-4 text-glow" />{s.contact.phone}</a></li>
              <li><a className={`${a} flex items-center gap-2`} href={s.contact.instagramUrl} target="_blank" rel="noopener noreferrer"><InstagramIcon className="h-4 w-4 text-glow" />@{s.contact.instagram}</a></li>
              <li className="flex items-center gap-2 text-zinc-400"><MapPin className="h-4 w-4 text-glow" />{s.contact.location}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-zinc-500 sm:flex-row">
            <p>© {new Date().getFullYear()} 132 Custom Tackle. All rights reserved.</p>
            <div className="flex gap-5"><Link href="/privacy" className="hover:text-glow">Privacy Policy</Link><Link href="/terms" className="hover:text-glow">Terms & Conditions</Link></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
