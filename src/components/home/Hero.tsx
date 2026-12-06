"use client";
import { getImageProps } from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ShoppingCart, Wrench } from "lucide-react";
import { BrushUnderline } from "@/components/shared/Brush";
import type { SiteSettingsData } from "@/config/site";

export function Hero({ h }: { h: SiteSettingsData["hero"] }) {
  const reduce = useReducedMotion();
  const up = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 40 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay: d, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <section className="relative isolate flex min-h-[600px] items-end overflow-hidden bg-ink text-white md:min-h-[640px] md:items-center lg:min-h-[680px]">
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <HeroPicture desktop={h.image} mobile={h.mobileImage || h.image} kenburns={!reduce} />
      </div>
      {/* left readability gradient + purple dusk tint */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/10 md:bg-gradient-to-r md:from-black md:via-black/80 md:to-black/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-transparent to-dark-purple/40 mix-blend-multiply" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink to-transparent" />
      <div className="grunge absolute inset-0 -z-10" />

      <div className="container-x relative pb-10 pt-56 md:py-16">
        <div className="max-w-3xl">
          <h1 className="h-brush text-[clamp(2.4rem,10vw,6.25rem)] leading-[0.95] drop-shadow-[0_4px_20px_rgba(0,0,0,.6)]">
            <motion.span className="block" {...up(0.05)}>{h.line1}</motion.span>
            <motion.span className="relative block" {...up(0.18)}>
              {h.line2}
              <BrushUnderline className="absolute -bottom-3 left-[18%] h-6 w-[62%] sm:-bottom-5 sm:h-8" delay={0.75} />
            </motion.span>
          </h1>
          <motion.p {...up(0.4)} className="mt-7 max-w-xl text-[15px] leading-relaxed text-zinc-200 sm:mt-9 sm:text-lg">{h.description}</motion.p>
          <motion.p {...up(0.5)} className="h-brush mt-4 text-xl uppercase sm:mt-5 sm:text-3xl">
            {h.tagline} <span className="text-glow [text-shadow:0_0_22px_rgba(168,85,247,.85)]">{h.taglineAccent}</span>
          </motion.p>
          <motion.div {...up(0.62)} className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:flex">
            <Link href="/shop" className="btn-primary h-12 px-3 text-base sm:h-14 sm:px-8 sm:text-xl"><ShoppingCart className="h-5 w-5" />Shop Jigs</Link>
            <Link href="/build-your-jig" className="btn-outline h-12 px-3 text-base sm:h-14 sm:px-8 sm:text-xl"><Wrench className="h-5 w-5" />Build Your Jig</Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Art-directed hero: each device downloads only its own image. */
function HeroPicture({ desktop, mobile, kenburns }: { desktop: string; mobile: string; kenburns: boolean }) {
  const alt = "Angler holding a largemouth bass on the rocks at LA Harbor at sunset";
  const common = { alt, fill: true, priority: true, sizes: "100vw" } as const;
  const { props: { srcSet: d } } = getImageProps({ ...common, src: desktop, quality: 80 });
  const { props: { srcSet: m, ...rest } } = getImageProps({ ...common, src: mobile, quality: 80 });
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={d} />
      <source media="(max-width: 767px)" srcSet={m} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...rest} className={`object-cover object-[70%_center] max-md:object-[65%_center] ${kenburns ? "animate-kenburns" : ""}`} />
    </picture>
  );
}
