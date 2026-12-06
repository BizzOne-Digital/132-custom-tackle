"use client";
import { useState } from "react";
import type { ProductDetail } from "@/types/catalog";
import { ProductGallery } from "./ProductGallery";
import { ProductConfigurator } from "./ProductConfigurator";

export function ProductView({ p, children }: { p: ProductDetail; children?: React.ReactNode }) {
  const [hex, setHex] = useState(p.colors[0]?.swatch ?? p.headColors[0]?.swatch);
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="lg:sticky lg:top-28 lg:self-start"><ProductGallery images={p.images} name={p.name} family={p.family} color={hex} /></div>
      <div>
        {children}
        <ProductConfigurator p={p} onColor={setHex} />
      </div>
    </div>
  );
}
