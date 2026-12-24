"use client";
import Image from "next/image";
import { useState } from "react";
import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { InstagramIcon } from "@/components/layout/Icons";

export function CommunityGallery({ images, instagramUrl }: { images: { src: string; alt: string }[]; instagramUrl: string }) {
  const [paused, setPaused] = useState(false);
  const row = [...images, ...images];
  return (
    <section className="overflow-hidden bg-ink py-20 text-white">
      <div className="container-x flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div>
          <h2 className="h-brush text-4xl sm:text-6xl">Follow the <span className="text-glow">132</span> Community</h2>
          <p className="mt-3 text-zinc-400">Catches, rigs and coastline from LA Harbor and beyond.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/submit-your-catch" className="btn-outline h-12">Submit Your Catch</Link>
          <button onClick={() => setPaused((p) => !p)} className="btn-outline h-12 w-12 px-0" aria-label={paused ? "Play gallery" : "Pause gallery"}>{paused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}</button>
          <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-primary h-12"><InstagramIcon /> Follow on Instagram</a>
        </div>
      </div>
      <div className={`mt-10 ${paused ? "paused" : ""}`} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="animate-marquee flex w-max gap-4">
          {row.map((img, i) => (
            <figure key={i} className={`relative shrink-0 overflow-hidden rounded-lg ${i % 3 === 0 ? "h-80 w-64" : i % 3 === 1 ? "h-80 w-96" : "h-80 w-72"}`} aria-hidden={i >= images.length}>
              <Image src={img.src} alt={i < images.length ? img.alt : ""} fill sizes="400px" className="object-cover transition-transform duration-500 hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-purple/50 to-transparent opacity-0 transition-opacity hover:opacity-100" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
