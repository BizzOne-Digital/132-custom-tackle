/**
 * Seeds reference data. Safe to re-run (upserts).
 *   npm run seed            → draft data: products UNPUBLISHED, variants UNAPPROVED, stock 0
 *   npm run seed -- --demo  → preview data: publishes demo catalog with sample stock (for staging only)
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db/connect";
import { Category, JigWeight, HookModel, HookCompatibilityRule, PaintColor, PackOption, Product, ProductVariant, SkirtPattern, FAQ, PageContent, FitIndexEntry } from "../src/models";
import { WEIGHTS, DEFAULT_COMPAT, DRAFT_SWING_PRICES, HOOK_SIZES } from "../src/lib/constants";

const DEMO = process.argv.includes("--demo");
const up = <T,>(M: mongoose.Model<T>, filter: object, doc: object) => M.findOneAndUpdate(filter, { $set: doc }, { upsert: true, returnDocument: "after", setDefaultsOnInsert: true });

async function main() {
  await connectDB();
  console.log(`Seeding (${DEMO ? "DEMO preview" : "draft"} mode)…`);

  const swingCat = await up(Category, { slug: "football-swing-jigs" }, { name: "Football Swing Jigs", family: "swing", sortOrder: 1, description: "Skirtless, articulated football heads." });
  const swimCat = await up(Category, { slug: "weedless-football-swim-jigs" }, { name: "Weedless Football Swim Jigs", family: "swim", sortOrder: 2, description: "Flat-eye, skirted football jigs." });

  for (const [i, w] of WEIGHTS.entries()) await up(JigWeight, { key: w.key }, { ...w, sortOrder: i, active: true });

  // Hook models: compatible sizes enabled through 5/0; 6/0 & 7/0 OFF until client confirms stock & cost.
  const enabledUpTo = HOOK_SIZES.indexOf("5/0");
  const sizes = HOOK_SIZES.map((s, i) => ({ size: s, enabled: i <= enabledUpTo }));
  // Customer-facing names per client: Standard 1X listed first, Strong 3X second. Model numbers stay internal (key only).
  await up(HookModel, { key: "bkk-9004" }, { name: "BKK Standard 1X", descriptor: "", description: "Standard-wire hook.", sortOrder: 1, sizes, active: true });
  await up(HookModel, { key: "bkk-9003" }, { name: "BKK Strong 3X", descriptor: "", description: "Heavy-wire 3X strength hook.", sortOrder: 2, sizes, active: true });

  for (const [weightKey, s] of Object.entries(DEFAULT_COMPAT)) await up(HookCompatibilityRule, { weightKey }, { sizes: s });

  await up(PackOption, { key: "single" }, { label: "Single", count: 1, kind: "single", active: true });
  await up(PackOption, { key: "3-pack" }, { label: "3-Pack", count: 3, kind: "pack", active: true });
  await up(PackOption, { key: "mix-3" }, { label: "Mix & Match 3-Pack", count: 3, kind: "mix", active: false });
  await up(PackOption, { key: "bulk-10" }, { label: "Bulk 10-Pack", count: 10, kind: "bulk", active: false });

  // Provisional swatches — replace with client-approved swatches/photos. Private SKU fields left blank intentionally.
  const P = "/04-builder-color-previews/";
  const stock = [["Matte Black", "#171717", "matte-black"], ["Black", "#050505", "glossy-black"], ["White", "#FFFFFF", "white"], ["Red", "#DC2626", "red"], ["Purple", "#7C3AED", "purple"], ["Tangie Orange", "#F97316", "tangie-orange"], ["Toxic Pea (Glow Green)", "#A3E635", "toxic-pea"]];
  const colorIds = [];
  for (const [name, swatch, img] of stock) colorIds.push((await up(PaintColor, { slug: slug(name) }, { name, swatch, finishImage: `${P}${img}.webp`, kind: "stock", active: true }))!._id);
  const heads = [["Black", "#0a0a0a", "head-black"], ["Pumpkin", "#b45309", "head-pumpkin"], ["Watermelon", "#4d7c0f", "head-watermelon"]];
  const headIds = [];
  for (const [name, swatch, s] of heads) headIds.push((await up(PaintColor, { slug: s }, { name, swatch, kind: "head", active: true }))!._id);

  const skirtIds = [];
  if (DEMO) {
    const W = "/05-weedless-jig-product-concepts/";
    for (const [n, img] of [["Black / Purple", "black-purple-01"], ["Black / Blue", "black-blue"], ["Green Pumpkin / Purple", "olive-purple-02"], ["Olive / Chartreuse", "olive-chartreuse"], ["Purple Glitter", "purple-glitter-01"], ["Olive / Orange", "olive-orange"]])
      skirtIds.push((await up(SkirtPattern, { slug: slug(n) }, { name: n, image: `${W}${img}.webp`, stock: 30, active: true }))!._id);
  }

  const swing = await up(Product, { slug: "football-swing-jig-3-pack" }, {
    name: "Football Swing Jig — 3-Pack", family: "swing", category: swingCat!._id, customBuildable: true, featured: true,
    shortDescription: "Skirtless, articulated football heads in stock colors. Sold in 3-packs.",
    description: "Articulated football swing jig heads built for rock, gravel and structure. Choose your weight, BKK hook model and size, and a stock paint color.",
    specs: [{ label: "Head", value: "Football, articulated" }, { label: "Hooks", value: "BKK 9003 (3X) / BKK 9004" }, { label: "Pack", value: "3 jigs" }],
    images: ["/09-extra-reference-concepts/color-head-assortment.webp", "/03-category-banners/football-swing-jigs-02.webp", "/06-page-banners/custom-colors-03.webp"],
    colors: colorIds, published: DEMO, priceApproved: DEMO, sortOrder: 1,
  });
  const swim = await up(Product, { slug: "weedless-football-swim-jig" }, {
    name: "Weedless Football Swim Jig", family: "swim", category: swimCat!._id, featured: true,
    shortDescription: "Flat-eye, skirted football jig for cover, grass and structure. Sold individually.",
    description: "Weedless football swim jig with a flat line tie. One skirt per jig.",
    specs: [{ label: "Eye", value: "Flat-eye" }, { label: "Sold", value: "Individually" }],
    images: ["/05-weedless-jig-product-concepts/black-purple-02.webp", "/05-weedless-jig-product-concepts/olive-purple-04.webp", "/05-weedless-jig-product-concepts/purple-glitter-02.webp", "/05-weedless-jig-product-concepts/olive-gold-purple.webp", "/08-rigged-bait-concepts/underwater-weedless-jig.webp"],
    headColors: headIds, skirts: skirtIds, published: DEMO && skirtIds.length > 0, priceApproved: DEMO, sortOrder: 2,
  });

  // Swing variants: draft prices per weight, both hook models, compatible+enabled sizes only. Unapproved unless --demo.
  let n = 0;
  for (const w of WEIGHTS) for (const hm of ["bkk-9003", "bkk-9004"]) for (const s of DEFAULT_COMPAT[w.key]) {
    if (HOOK_SIZES.indexOf(s as never) > enabledUpTo) continue;
    const variantKey = `${swing!.slug}_${w.key}_${hm}_${s.replace("/", "-").replace("#", "n")}_3-pack`;
    await ProductVariant.updateOne({ variantKey }, { $set: { product: swing!._id, weightKey: w.key, hookModelKey: hm, hookSize: s, packKey: "3-pack", priceCents: DRAFT_SWING_PRICES[w.key], approved: DEMO, active: true, ...(DEMO ? { stock: 25 } : {}) }, ...(DEMO ? {} : { $setOnInsert: { stock: 0 } }) }, { upsert: true });
    n++;
  }
  for (const [w, s, price] of [["3-8", "4/0", 699], ["1-2", "5/0", 749]] as const) {
    const variantKey = `${swim!.slug}_${w}_na_${s.replace("/", "-")}_single`;
    await ProductVariant.updateOne({ variantKey }, { $set: { product: swim!._id, weightKey: w, hookSize: s, packKey: "single", priceCents: price, approved: DEMO, active: true, ...(DEMO ? { stock: 40 } : {}) }, ...(DEMO ? {} : { $setOnInsert: { stock: 0 } }) }, { upsert: true });
  }
  console.log(`  ${n} swing variants, 2 swim variants`);

  // Draft FAQs (status draft — publish after client confirmation)
  const faqs = [
    ["Products", "What's the difference between a Swing Jig and a Swim Jig?", "Football Swing Jigs are skirtless with an articulated hook. Weedless Football Swim Jigs are flat-eye, skirted jigs sold individually."],
    ["Hook Selection", "Which hook model should I choose?", "BKK 9003 is a 3X heavy-wire hook; BKK 9004 is standard wire. [Confirm recommended use with client.]"],
    ["Jig Compatibility", "Why can't I select some hook sizes?", "Each weight is compatible with a specific hook size range, and only approved, in-stock combinations can be ordered."],
    ["Specialty Colors", "Can I get a custom color?", "Yes — specialty colors are quote-only. Submit a request on the Custom Colors page."],
    ["Shipping", "How much is shipping?", "[DRAFT — awaiting client-approved shipping rates.]"],
    ["Returns", "What is your return policy?", "[DRAFT — awaiting client-approved returns policy.]"],
    ["Payments", "What payment methods do you accept?", "[DRAFT — awaiting payment provider approval.]"],
    ["Wholesale", "Do you offer wholesale?", "Yes. Independent tackle shops, bait makers and dealers can apply on the Wholesale / Dealers page."],
    ["Fit Index Submissions", "How do I submit a bait fit?", "Use the Submit a Fit form on the Fit Index page. Submissions are reviewed before publishing."],
  ];
  for (const [i, [category, question, answer]] of faqs.entries()) await up(FAQ, { question }, { category, answer, sortOrder: i, status: answer.includes("DRAFT") ? "draft" : DEMO ? "published" : "draft" });

  await PageContent.updateOne({ key: "shipping-returns" }, { $setOnInsert: { key: "shipping-returns", published: false, data: { sections: ["Shipping Destinations", "Shipping Methods", "Shipping Rates", "Processing Times", "Order Tracking", "Returns", "Exchanges", "Damaged Products", "Incorrect Orders", "Custom Order Policy"].map((title) => ({ title, body: "[DRAFT — awaiting client confirmation]" })) } } }, { upsert: true });

  // Demonstration Fit Index records: never published.
  await up(FitIndexEntry, { baitModel: "Demo Craw (example)", demo: true }, { baitMaker: "Example Bait Co.", baitLength: '3.5"', hookBrand: "BKK", hookModel: "9004", hookSize: "3/0", notes: "Demonstration record — not real data.", status: "pending", published: false, source: "admin" });

  console.log("Done.");
  await mongoose.disconnect();
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
main().catch((e) => { console.error(e); process.exit(1); });
