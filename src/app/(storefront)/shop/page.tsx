import { Suspense } from "react";
import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { ProductCardSkeleton } from "@/components/products/ProductCard";
import { getCatalog } from "@/services/catalog";
import { IMG } from "@/config/images";

export const metadata: Metadata = { title: "Shop Jigs", description: "Football swing jigs and weedless football swim jigs from 132 Custom Tackle, Wilmington, CA.", alternates: { canonical: "/shop" } };

export default async function ShopPage() {
  const products = await getCatalog();
  return (
    <>
      <PageHero title="Where Predators Become" accent="PREY!" sub="Football Swing Jigs and Weedless Football Swim Jigs — built in Wilmington for the waters we fish." image={IMG.shopHero} />
      <Suspense fallback={<div className="container-x grid gap-5 py-10 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>}>
        <ShopBrowser products={products} />
      </Suspense>
    </>
  );
}
