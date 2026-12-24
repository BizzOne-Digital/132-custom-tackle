import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, ShieldCheck, Users, Anchor, Scale, Fish, Palette, ShoppingCart, Search, Send } from "lucide-react";
import { IMG, FINISH_EXAMPLES } from "@/config/images";
import { Reveal } from "@/components/shared/Reveal";
import { BrushSwoosh, Splash } from "@/components/shared/Brush";
import { SectionHeading } from "@/components/shared/SectionHeading";

export function BenefitsStrip() {
  const items = [
    { icon: BadgeCheck, t: "Independent Tackle Brand", d: "Made by anglers in Wilmington, CA" },
    { icon: ShieldCheck, t: "Secure Guest Checkout", d: "No account required" },
    { icon: Anchor, t: "Built for SoCal", d: "From LA Harbor to the entire coast" },
    { icon: Users, t: "Community Driven", d: "Local anglers, bait makers & shops" },
  ];
  return (
    <section aria-label="Why 132" className="border-y border-white/5 bg-ink-2 text-white">
      <div className="container-x grid grid-cols-2 lg:grid-cols-4">
        {items.map((i, n) => (
          <div key={i.t} className={`flex flex-col items-center gap-2 px-3 py-5 text-center sm:flex-row sm:gap-3 sm:px-6 sm:text-left ${n % 2 ? "border-l" : ""} lg:border-l lg:first:border-l-0 border-glow/30 ${n > 1 ? "border-t lg:border-t-0" : ""}`}>
            <i.icon className="h-8 w-8 shrink-0 text-glow sm:h-9 sm:w-9" strokeWidth={1.6} />
            <div><p className="font-display text-[15px] font-bold uppercase leading-tight sm:text-lg">{i.t}</p><p className="text-xs text-zinc-400 sm:text-sm">{i.d}</p></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CategoryBanner({ href, title, text, cta, image, dir }: { href: string; title: string; text: string; cta: string; image: string; dir: "left" | "right" }) {
  return (
    <Reveal dir={dir}>
      <Link href={href} className="group relative isolate flex min-h-[300px] overflow-hidden rounded-lg bg-ink text-white sm:min-h-[340px]">
        <Image src={image} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="-z-20 object-cover object-right transition-transform duration-700 group-hover:scale-110" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/70 to-transparent" />
        <div className="absolute -right-2 top-0 -z-10 h-full w-6 bg-glow/90 rough-edge" />
        <Splash className="absolute -bottom-10 -left-10 -z-10 h-40 w-40 opacity-30" />
        <div className="mr-auto flex w-[62%] flex-col sm:w-[52%] justify-center p-6 sm:p-8">
          <h3 className="h-brush text-3xl sm:text-4xl xl:text-5xl">{title}</h3>
          <BrushSwoosh className="mt-2 h-3 w-32" />
          <p className="mt-3 text-sm text-zinc-300 sm:text-base">{text}</p>
          <span className="btn-primary mt-5 h-11 w-fit px-3 text-sm sm:px-5 sm:text-base">{cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </div>
      </Link>
    </Reveal>
  );
}

export function CategoryBanners() {
  return (
    <section className="container-x grid gap-5 py-10 lg:grid-cols-2">
      <CategoryBanner dir="left" href="/shop?category=football-swing-jigs" title="Football Swing Jigs"
        text="Skirtless, articulated football heads. Build it your way or grab a ready-to-order pack." cta="Shop Swing Jigs" image={IMG.swingBanner} />
      <CategoryBanner dir="right" href="/shop?category=weedless-football-swim-jigs" title="Weedless Football Swim Jigs"
        text="Flat-eye, skirted jigs designed for fishing around cover and structure." cta="Shop Swim Jigs" image={IMG.swimBanner} />
    </section>
  );
}

export function BuilderPromo() {
  const steps = [{ i: Scale, t: "Choose Weight" }, { i: Anchor, t: "Select Hook" }, { i: Palette, t: "Pick Color" }, { i: ShoppingCart, t: "Add to Cart" }];
  return (
    <section className="relative isolate overflow-hidden bg-ink py-20 text-white">
      <div className="grunge absolute inset-0 -z-10" />
      <div className="absolute -left-40 top-1/2 -z-10 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-glow/20 blur-[120px]" />
      <div className="container-x grid items-center gap-12 lg:grid-cols-2">
        <Reveal dir="left" className="relative mx-auto aspect-square w-full max-w-lg">
          <div className="absolute inset-0 overflow-hidden rounded-2xl border border-glow/30 shadow-[0_0_80px_-20px_rgba(168,85,247,.7)]"><Image src={IMG.colorHeads} alt="Jig heads in stock paint colors" fill sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" /></div>
          <span className="absolute bottom-6 left-6 rounded border border-glow/50 bg-black/60 px-3 py-1 font-display text-sm uppercase tracking-wider text-glow">BKK Standard 1X · BKK Strong 3X</span>
        </Reveal>
        <Reveal dir="right">
          <h2 className="h-brush text-5xl sm:text-6xl lg:text-7xl">Build It <span className="text-glow">Your Way.</span></h2>
          <p className="mt-5 text-xl font-semibold">Choose your weight. Pick your hook. Select your color.</p>
          <p className="mt-2 text-zinc-400">Build a jig using our approved, in-stock combinations.</p>
          <ol className="relative mt-10 grid grid-cols-4 gap-2">
            <div className="absolute left-[12%] right-[12%] top-7 h-0.5 bg-gradient-to-r from-glow via-glow/60 to-glow" aria-hidden />
            {steps.map((s, n) => (
              <li key={s.t} className="relative flex flex-col items-center text-center">
                <span className="relative grid h-14 w-14 place-items-center rounded-full border-2 border-glow bg-ink shadow-[0_0_20px_rgba(168,85,247,.5)]"><s.i className="h-6 w-6 text-glow" /></span>
                <span className="mt-2 font-display text-xs font-bold uppercase text-zinc-300 sm:text-sm">{n + 1}. {s.t}</span>
              </li>
            ))}
          </ol>
          <Link href="/build-your-jig" className="btn-primary mt-10 h-14 px-8 text-xl">Start Building <ArrowRight className="h-5 w-5" /></Link>
        </Reveal>
      </div>
    </section>
  );
}

export function CustomColorsPromo() {

  return (
    <section className="relative overflow-hidden bg-off py-20">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
        <Reveal dir="left">
          <p className="font-display text-lg font-bold uppercase tracking-[0.2em] text-deep">Specialty Finishes</p>
          <h2 className="h-display mt-2 text-5xl sm:text-6xl lg:text-7xl">Your Water.<br /><span className="text-deep">Your Colors.</span></h2>
          <BrushSwoosh className="mt-3 h-4 w-48" />
          <p className="mt-5 max-w-lg text-lg text-zinc-600">Looking for a specialty finish, color match, or a completely new colorway? Explore our finish gallery and request a custom quote.</p>
          <Link href="/custom-colors" className="btn-dark mt-8 h-14 px-8 text-xl">Explore Custom Colors <ArrowRight className="h-5 w-5" /></Link>
        </Reveal>
        <Reveal dir="right" className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {FINISH_EXAMPLES.map(([name, src]) => (
            <div key={name} className="group flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-black/5">
              <div className="relative aspect-square">
                <Image src={src} alt={`${name} finish example`} fill sizes="(min-width:1024px) 15vw, 45vw" className="object-contain p-2 transition-transform duration-500 group-hover:scale-105" />
              </div>
              <span className="truncate bg-ink px-3 py-2 font-display text-sm font-bold uppercase text-white">{name}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function BuiltInWilmington() {
  return (
    <section className="grid bg-ink text-white lg:grid-cols-2">
      <div className="relative min-h-[340px] lg:min-h-[520px]">
        <Image src={IMG.wilmingtonMono} alt="Black-and-white view of the LA Harbor cranes from the Wilmington breakwall" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ink/80" />
      </div>
      <Reveal dir="right" className="relative flex flex-col justify-center p-8 sm:p-14">
        <Splash className="absolute right-6 top-6 h-24 w-24 opacity-20" />
        <MapPin className="h-10 w-10 text-glow" />
        <h2 className="h-brush mt-4 text-5xl sm:text-6xl">Built in <span className="text-glow">Wilmington, CA.</span></h2>
        <p className="mt-4 font-display text-xl font-bold uppercase tracking-[0.15em] text-zinc-300">LA Harbor. SoCal Coast. Fished Everywhere.</p>
        <p className="mt-6 max-w-lg text-zinc-400">132 Custom Tackle is an independent tackle brand from Wilmington, California. We make affordable jigs for the waters we fish around LA Harbor and along the SoCal coast. We work with local anglers, bait makers and tackle shops to help people find the right setup.</p>
        <Link href="/about" className="btn-outline mt-8 h-12 w-fit">Our Story <ArrowRight className="h-4 w-4" /></Link>
      </Reveal>
    </section>
  );
}

export function FitIndexPromo() {
  return (
    <section className="py-20">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-2xl border border-line bg-white p-8 shadow-[0_30px_80px_-40px_rgba(109,40,217,.35)] sm:p-12">
          <Fish className="absolute -right-6 -top-6 h-40 w-40 rotate-12 text-glow/10" />
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="font-display text-lg font-bold uppercase tracking-[0.2em] text-deep">Bait & Hook Fit Index</p>
              <h2 className="h-display mt-2 text-5xl sm:text-6xl">Find Your Perfect Fit.</h2>
              <p className="mt-4 text-lg text-zinc-600">A reference library matching soft plastics to the right hook — sourced from anglers and bait makers, reviewed before it's published.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/fit-index" className="btn-primary">Explore Fit Index</Link>
                <Link href="/fit-index#submit" className="btn-ghost">Submit a Fit</Link>
              </div>
            </div>
            <form action="/fit-index" className="grid gap-3 rounded-xl bg-off p-5 sm:p-6">
              <div><label className="label" htmlFor="fx-maker">Bait maker</label><input id="fx-maker" name="maker" className="input" placeholder="e.g. your favorite bait maker" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label" htmlFor="fx-model">Bait model</label><input id="fx-model" name="model" className="input" placeholder="Model" /></div>
                <div><label className="label" htmlFor="fx-len">Bait length</label><input id="fx-len" name="length" className="input" placeholder='e.g. 4"' /></div>
              </div>
              <button className="btn-dark mt-1"><Search className="h-4 w-4" />Search Fits</button>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function WholesalePromo() {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-20 text-white diag-top">
      <Image src={IMG.wholesaleHero} alt="" fill sizes="100vw" className="-z-20 object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-dark-purple/80 via-black/80 to-black" />
      <div className="grunge absolute inset-0 -z-10" />
      <div className="container-x flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <Reveal dir="left" className="max-w-2xl">
          <h2 className="h-brush text-4xl sm:text-6xl">Let&apos;s Build Something <span className="text-glow">Together.</span></h2>
          <p className="mt-4 text-lg text-zinc-300">Independent tackle shops, bait makers and dealers can request information about wholesale opportunities, collaboration packs and private catalog pricing.</p>
        </Reveal>
        <Reveal dir="right"><Link href="/wholesale" className="btn-primary h-14 px-8 text-xl">Become a Dealer <ArrowRight className="h-5 w-5" /></Link></Reveal>
      </div>
    </section>
  );
}

export function NewsletterSection({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-gradient-to-br from-deep via-dark-purple to-ink py-16 text-white">
      <div className="container-x grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 className="h-display text-5xl sm:text-6xl">Stay in the Loop.</h2>
          <p className="mt-3 text-lg text-purple-100">Get updates on new products, limited color drops and collaborations.</p>
        </div>
        {children}
      </div>
    </section>
  );
}
export { SectionHeading, Send };
