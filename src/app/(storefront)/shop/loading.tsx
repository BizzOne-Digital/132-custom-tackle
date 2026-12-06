import { ProductCardSkeleton } from "@/components/products/ProductCard";
export default function Loading() {
  return <div className="container-x grid gap-5 py-24 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}</div>;
}
