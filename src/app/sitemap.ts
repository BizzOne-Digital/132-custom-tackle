import type { MetadataRoute } from "next";
import { getCatalog } from "@/services/catalog";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/build-your-jig", "/custom-colors", "/fit-index", "/wholesale", "/about", "/faq", "/contact", "/shipping-returns"];
  const products = await getCatalog();
  return [...pages.map((p) => ({ url: `${SITE}${p}`, changeFrequency: "weekly" as const, priority: p ? 0.7 : 1 })),
    ...products.map((p) => ({ url: `${SITE}/shop/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 }))];
}
