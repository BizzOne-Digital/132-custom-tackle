export type PublicColor = { id: string; name: string; slug: string; swatch: string; finishImage?: string };
export type PublicSkirt = { id: string; name: string; image?: string; inStock: boolean };
export type PublicVariant = {
  id: string; weightKey: string; weightLabel: string; hookModelKey?: string; hookModelName?: string;
  hookSize: string; packKey: string; packLabel: string; packCount: number; priceCents: number; inStock: boolean;
};
export type ProductCard = {
  id: string; slug: string; name: string; family: "swing" | "swim" | "bait"; categorySlug?: string;
  image?: string; startingPriceCents: number | null; inStock: boolean;
  colors: PublicColor[]; weights: string[]; hookModels: string[]; hookSizes: string[]; packCounts: number[];
  packLabel?: string; collections: string[]; featured: boolean; customBuildable: boolean;
  singleVariantId?: string; createdAt: string; skirts: string[];
};
export type ProductDetail = ProductCard & {
  shortDescription?: string; description?: string; specs: { label: string; value: string }[]; images: string[];
  variants: PublicVariant[]; headColors: PublicColor[]; skirtOptions: PublicSkirt[]; seoTitle?: string; seoDescription?: string;
  fits: { id: string; baitMaker: string; baitModel: string; baitLength: string; hookSize: string }[];
};
export type CartLine = {
  lineId: string; productId: string; variantId: string; slug: string; name: string; image?: string;
  family: string; quantity: number; unitCents: number;
  config: {
    weightLabel?: string; hookModel?: string; hookSize?: string; colorId?: string; colorName?: string;
    headColorId?: string; headColorName?: string; skirtId?: string; skirtName?: string;
    packLabel?: string; packCount?: number;
  };
};
