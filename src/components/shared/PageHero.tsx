import Image from "next/image";
import { BrushSwoosh } from "./Brush";

export function PageHero({ title, accent, sub, image, children }: { title: string; accent?: string; sub?: string; image: string; children?: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-white">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-70" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/70 to-transparent" />
      <div className="grunge absolute inset-0 -z-10" />
      <div className="container-x py-16 sm:py-24">
        <h1 className="h-brush text-4xl sm:text-6xl lg:text-7xl">
          {title} {accent && <span className="text-glow [text-shadow:0_0_24px_rgba(168,85,247,.6)]">{accent}</span>}
        </h1>
        <BrushSwoosh className="mt-3 h-5 w-56" />
        {sub && <p className="mt-5 max-w-2xl text-lg text-zinc-300">{sub}</p>}
        {children}
      </div>
    </section>
  );
}
