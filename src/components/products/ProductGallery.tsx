"use client";
import Image from "next/image";
import { useState } from "react";
import { JigArt } from "@/components/shared/JigArt";

export function ProductGallery({ images, name, family, color, skirt }: { images: string[]; name: string; family: string; color?: string; skirt?: string[] }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const valid = images.filter((s) => !s.startsWith("/uploads/"));
  if (!valid.length) {
    return (
      <div className="relative aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-off to-zinc-200">
        <JigArt variant={family === "swim" ? "swim" : "swing"} color={color} skirt={skirt ?? (family === "swim" ? ["#7C3AED", "#111", "#7C3AED", "#3f3f46"] : undefined)} className="absolute inset-10 drop-shadow-2xl" title={`${name} illustration`} />
        <span className="absolute bottom-3 left-3 rounded bg-white/80 px-2 py-1 text-xs text-muted">Illustration — product photos coming soon</span>
      </div>
    );
  }
  return (
    <div>
      <div className="relative aspect-square cursor-zoom-in overflow-hidden rounded-xl bg-off"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}>
        <Image src={valid[i]} alt={`${name} — image ${i + 1}`} fill priority sizes="(min-width:1024px) 50vw, 100vw"
          className="object-contain transition-transform duration-200" style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
      </div>
      {valid.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {valid.map((src, n) => (
            <button key={src} onClick={() => setI(n)} aria-label={`Show image ${n + 1}`} aria-current={n === i}
              className={`relative aspect-square overflow-hidden rounded-md border-2 bg-off ${n === i ? "border-glow" : "border-transparent"}`}>
              <Image src={src} alt="" fill sizes="100px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
