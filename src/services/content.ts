import "server-only";
import { unstable_cache } from "next/cache";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { GalleryImage, FAQ, PageContent, FinishGallery, FitIndexEntry } from "@/models";
import { TEMP_GALLERY } from "@/config/images";

const safe = <T,>(fn: () => Promise<T>, fallback: T) => async () => {
  if (!isDbConfigured()) return fallback;
  try { await connectDB(); return await fn(); } catch (e) { console.error(e); return fallback; }
};

export const getGallery = unstable_cache(safe(async () => {
  const imgs = await GalleryImage.find({ published: true }).sort({ sortOrder: 1 }).limit(16).lean();
  return imgs.length ? imgs.map((i) => ({ src: i.image!, alt: i.alt || "132 Custom Tackle community photo" })) : TEMP_GALLERY;
}, TEMP_GALLERY), ["gallery"], { tags: ["gallery"], revalidate: 3600 });

export const getFaqs = unstable_cache(safe(async () => {
  const f = await FAQ.find({ status: "published" }).sort({ category: 1, sortOrder: 1 }).lean();
  return f.map((x) => ({ id: String(x._id), category: x.category || "General", question: x.question || "", answer: x.answer || "" }));
}, [] as { id: string; category: string; question: string; answer: string }[]), ["faqs"], { tags: ["faq"], revalidate: 3600 });

export type PolicySection = { title: string; body: string };
export const getPage = (key: string) => unstable_cache(safe(async () => {
  const p = await PageContent.findOne({ key, published: true }).lean();
  return (p?.data as { sections?: PolicySection[] } | undefined) ?? null;
}, null as { sections?: PolicySection[] } | null), ["page", key], { tags: ["pages", `page:${key}`], revalidate: 3600 })();

export const getFinishes = unstable_cache(safe(async () => {
  const f = await FinishGallery.find({ published: true }).sort({ sortOrder: 1 }).lean();
  return f.map((x) => ({ id: String(x._id), title: x.title || "", description: x.description || "", image: x.image || "" }));
}, [] as { id: string; title: string; description: string; image: string }[]), ["finishes"], { tags: ["finishes"], revalidate: 3600 });

/** Only approved + published Fit Index entries; submitter identity never selected. */
export const getFitEntries = unstable_cache(safe(async () => {
  const f = await FitIndexEntry.find({ status: "approved", published: true }).select("-submitter")
    .populate({ path: "compatibleProducts", select: "slug name", match: { published: true } }).sort({ baitMaker: 1 }).lean();
  return f.map((x) => ({
    id: String(x._id), baitMaker: x.baitMaker || "", baitModel: x.baitModel || "", baitLength: x.baitLength || "",
    hookBrand: x.hookBrand || "", hookModel: x.hookModel || "", hookSize: x.hookSize || "", notes: x.notes || "", image: x.image?.startsWith("/api/uploads/") || x.image?.startsWith("https://") ? x.image : "",
    products: ((x.compatibleProducts || []) as unknown as { slug: string; name: string }[]).filter(Boolean).map((p) => ({ slug: p.slug, name: p.name })),
  }));
}, [] as { id: string; baitMaker: string; baitModel: string; baitLength: string; hookBrand: string; hookModel: string; hookSize: string; notes: string; image: string; products: { slug: string; name: string }[] }[]),
["fit"], { tags: ["fit"], revalidate: 3600 });
