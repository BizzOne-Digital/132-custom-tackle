import { CheckCircle2, Circle } from "lucide-react";
import { connectDB } from "@/lib/db/connect";
import { Product, PaintColor, SkirtPattern, ProductVariant, PageContent, GalleryImage } from "@/models";
import { getSettingsUncached } from "@/lib/settings";
import { emailConfigured } from "@/lib/email";
import { activeProvider } from "@/lib/payments";

/** Live launch checklist: auto-checks what the system can verify; the rest needs client sign-off. */
export default async function Launch() {
  await connectDB();
  const s = await getSettingsUncached();
  const [published, approvedPrice, imgs, colorsWithSku, colorsTotal, skirts, variants, policy, tempGallery] = await Promise.all([
    Product.countDocuments({ published: true }), Product.countDocuments({ published: true, priceApproved: true }),
    Product.countDocuments({ published: true, "images.0": { $exists: true } }),
    PaintColor.countDocuments({ active: true, privateSku: { $exists: true, $ne: "" } }), PaintColor.countDocuments({ active: true }),
    SkirtPattern.countDocuments({ active: true, image: { $exists: true, $ne: "" } }), ProductVariant.countDocuments({ approved: true, stock: { $gt: 0 } }),
    PageContent.exists({ key: "shipping-returns", published: true }), GalleryImage.countDocuments({ tempStock: true, published: true }),
  ]);
  const items: [string, boolean, string?][] = [
    ["Final product photography uploaded", published > 0 && imgs === published, `${imgs}/${published} published products have photos`],
    ["Full online product assortment published", published > 0], ["Exact product prices approved", published > 0 && approvedPrice === published, `${approvedPrice}/${published}`],
    ["Stock levels entered", variants > 0, `${variants} approved in-stock variants`],
    ["Approved hook model combinations", variants > 0], ["Complete color library", colorsTotal > 0],
    ["Private color SKUs entered", colorsTotal > 0 && colorsWithSku === colorsTotal, `${colorsWithSku}/${colorsTotal}`],
    ["Approved skirt patterns (with photos)", skirts > 0], ["Shipping rates approved", s.shipping.approved && s.shipping.methods.some((m) => m.active)],
    ["Shipping destinations confirmed", Boolean(policy)], ["Tax configuration approved", s.tax.approved], ["Returns policy published", Boolean(policy)],
    ["Payment provider configured", activeProvider() === "stripe", activeProvider() === "stripe" ? (process.env.STRIPE_SECRET_KEY?.startsWith("sk_live") ? "LIVE keys" : "test mode") : "manual only"],
    ["Order email settings (SMTP)", emailConfigured()], ["Temporary stock imagery replaced", tempGallery === 0, `${tempGallery} temp images still published (hero & banners use temp Unsplash until replaced in Settings)`],
    ["Optional Baitworks pages decided", false, "Client scope decision"], ["Final page allowance classification confirmed with BizzOne", false, "Includes dynamic product, cart, checkout and admin routes"],
    ["Checkout enabled", s.checkoutEnabled],
  ];
  return (
    <div>
      <h1 className="font-display text-4xl font-extrabold uppercase">Launch Checklist</h1>
      <p className="mt-1 text-sm text-muted">Do not enable live checkout until every item is complete and approved by the client.</p>
      <ul className="mt-6 divide-y divide-line rounded-lg border border-line bg-white">
        {items.map(([t, done, note]) => <li key={t} className="flex items-start gap-3 px-5 py-3">{done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> : <Circle className="h-5 w-5 shrink-0 text-zinc-300" />}<div><p className="font-medium">{t}</p>{note && <p className="text-xs text-muted">{note}</p>}</div></li>)}
      </ul>
    </div>
  );
}
