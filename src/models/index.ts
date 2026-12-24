import { Schema, model } from "./_util";
const ts = { timestamps: true } as const;
const { ObjectId, Mixed } = Schema.Types;

/* ---------- Admin ---------- */
export const AdminUser = model("AdminUser", new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: String,
  passwordHash: { type: String, required: true, select: false },
  active: { type: Boolean, default: true },
  lastLoginAt: Date,
}, ts));

export const AdminSession = model("AdminSession", new Schema({
  tokenHash: { type: String, required: true, unique: true },
  user: { type: ObjectId, ref: "AdminUser", required: true },
  expiresAt: { type: Date, required: true },
  revokedAt: Date,
  csrf: { type: String, required: true },
  ip: String,
}, ts).index({ expiresAt: 1 }, { expireAfterSeconds: 0 }));

/* ---------- Catalog ---------- */
export const Category = model("Category", new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  family: { type: String, enum: ["swing", "swim", "collection"], required: true },
  description: String,
  bannerImage: String,
  sortOrder: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}, ts));

export const JigWeight = model("JigWeight", new Schema({
  key: { type: String, required: true, unique: true }, // stable id e.g. "1-4"
  label: { type: String, required: true },             // display "1/4 oz"
  ounces: { type: Number, required: true },
  sortOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, ts));

export const HookModel = model("HookModel", new Schema({
  key: { type: String, required: true, unique: true }, // "bkk-9003"
  name: { type: String, required: true },              // customer-facing, e.g. "BKK Strong 3X" (no model numbers)
  descriptor: String,
  description: String,
  image: String,
  sortOrder: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  // per-model approved sizes; compatibility != availability
  sizes: [{ size: String, enabled: { type: Boolean, default: false }, _id: false }],
}, ts));

export const HookCompatibilityRule = model("HookCompatibilityRule", new Schema({
  weightKey: { type: String, required: true, unique: true },
  sizes: [String],
}, ts));

export const PaintColor = model("PaintColor", new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  swatch: { type: String, default: "#000000" },
  finishImage: String,
  active: { type: Boolean, default: true },
  kind: { type: String, enum: ["stock", "head"], default: "stock" },
  // PRIVATE — never selected by public queries
  privateSku: { type: String, unique: true, sparse: true, select: false },
  supplier: { type: String, select: false },
  supplierColorNumber: { type: String, select: false },
  privateNotes: { type: String, select: false },
}, ts));

export const SkirtPattern = model("SkirtPattern", new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  image: String,
  stock: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  products: [{ type: ObjectId, ref: "Product" }],
}, ts));

export const PackOption = model("PackOption", new Schema({
  key: { type: String, required: true, unique: true },
  label: { type: String, required: true },
  count: { type: Number, required: true },
  kind: { type: String, enum: ["single", "pack", "mix", "bulk"], default: "pack" },
  active: { type: Boolean, default: true },
}, ts));

export const Product = model("Product", new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  family: { type: String, enum: ["swing", "swim", "bait"], required: true, index: true },
  category: { type: ObjectId, ref: "Category" },
  collections: [{ type: String, index: true }], // "limited-drops", "collab-packs"
  shortDescription: String,
  description: String,
  specs: [{ label: String, value: String, _id: false }],
  images: [String],
  colors: [{ type: ObjectId, ref: "PaintColor" }],
  headColors: [{ type: ObjectId, ref: "PaintColor" }],
  skirts: [{ type: ObjectId, ref: "SkirtPattern" }],
  customBuildable: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: false, index: true },
  priceApproved: { type: Boolean, default: false },
  archived: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
  seoTitle: String, seoDescription: String,
}, ts));

export const ProductVariant = model("ProductVariant", new Schema({
  product: { type: ObjectId, ref: "Product", required: true, index: true },
  variantKey: { type: String, required: true, unique: true },
  weightKey: { type: String, required: true },
  hookModelKey: String,
  hookSize: { type: String, required: true },
  packKey: { type: String, required: true },
  priceCents: { type: Number, required: true, min: 0 },
  stock: { type: Number, default: 0, min: 0 },
  approved: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  productionSku: { type: String, select: false },
}, ts).index({ product: 1, weightKey: 1, hookModelKey: 1, hookSize: 1, packKey: 1 }));

/* ---------- Orders ---------- */
const OrderItem = new Schema({
  product: { type: ObjectId, ref: "Product" },
  variant: { type: ObjectId, ref: "ProductVariant" },
  name: String, slug: String, image: String, family: String,
  config: {
    weightKey: String, weightLabel: String,
    hookModel: String, hookSize: String,
    colorId: String, colorName: String,
    headColorId: String, headColorName: String,
    skirtId: String, skirtName: String,
    packKey: String, packLabel: String, packCount: Number,
  },
  quantity: Number, unitCents: Number, totalCents: Number,
  privateColorSku: String,   // private production fields
  productionSku: String,
}, { _id: false });

export const Order = model("Order", new Schema({
  orderNumber: { type: String, required: true, unique: true },
  accessTokenHash: { type: String, required: true, select: false },
  status: { type: String, default: "pending_payment", index: true,
    enum: ["pending_payment","paid","processing","in_production","ready_to_ship","shipped","delivered","cancelled","refunded"] },
  paymentStatus: { type: String, default: "unpaid", enum: ["unpaid", "paid", "failed", "refunded", "expired"] },
  paymentProvider: { type: String, default: "manual" },
  paymentSessionId: { type: String, index: true, sparse: true },
  customer: { name: String, email: String, phone: String },
  shippingAddress: { line1: String, line2: String, city: String, state: String, postalCode: String, country: String },
  billingAddress: { line1: String, line2: String, city: String, state: String, postalCode: String, country: String },
  shippingMethod: { key: String, label: String },
  items: [OrderItem],
  discountCode: String,
  subtotalCents: Number, discountCents: Number, shippingCents: Number, taxCents: Number, totalCents: Number,
  notes: String, adminNotes: String,
  tracking: { carrier: String, number: String, url: String },
  inventoryReserved: { type: Boolean, default: false },
  inventoryReleased: { type: Boolean, default: false },
  reservationExpiresAt: Date,
  emailStatus: { type: String, default: "pending" },
  idempotencyKey: { type: String, unique: true, sparse: true },
}, ts));

export const PaymentEvent = model("PaymentEvent", new Schema({
  eventId: { type: String, required: true, unique: true },
  provider: String, type: String, order: { type: ObjectId, ref: "Order" }, payload: Mixed,
}, ts));

export const DiscountCode = model("DiscountCode", new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ["percent", "fixed"], required: true },
  value: { type: Number, required: true }, // percent 0-100 or cents
  minSubtotalCents: { type: Number, default: 0 },
  startsAt: Date, endsAt: Date,
  usageLimit: Number, usedCount: { type: Number, default: 0 },
  productIds: [{ type: ObjectId, ref: "Product" }],
  families: [String],
  active: { type: Boolean, default: false },
}, ts));

/* ---------- Submissions ---------- */
const status = { type: String, default: "new", index: true };
export const CustomColorRequest = model("CustomColorRequest", new Schema({
  name: String, email: String, phone: String, jigType: String, weight: String, hookPreference: String,
  desiredColor: String, quantity: String, referenceImage: String, instructions: String,
  status, adminNotes: String, emailStatus: String,
}, ts));

export const WholesaleInquiry = model("WholesaleInquiry", new Schema({
  businessName: String, contactName: String, email: String, phone: String, website: String,
  location: String, businessType: String, interestedProducts: String, estimatedVolume: String, message: String,
  status, adminNotes: String, emailStatus: String,
}, ts));

export const ContactMessage = model("ContactMessage", new Schema({
  name: String, email: String, phone: String, subject: String, inquiryType: String, message: String,
  status, adminNotes: String, emailStatus: String,
}, ts));

export const NewsletterSubscriber = model("NewsletterSubscriber", new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  consentAt: Date, source: String, active: { type: Boolean, default: true },
}, ts));

export const FitIndexEntry = model("FitIndexEntry", new Schema({
  baitMaker: { type: String, index: true }, baitModel: String, baitLength: String,
  hookBrand: String, hookModel: String, hookSize: String, notes: String, image: String,
  compatibleProducts: [{ type: ObjectId, ref: "Product" }],
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
  published: { type: Boolean, default: false, index: true },
  demo: { type: Boolean, default: false },
  submitter: { name: { type: String, select: false }, email: { type: String, select: false } },
  source: { type: String, enum: ["admin", "public"], default: "public" },
}, ts));

export const FinishGallery = model("FinishGallery", new Schema({
  title: String, description: String, image: String, sortOrder: Number, published: { type: Boolean, default: false },
}, ts));

export const GalleryImage = model("GalleryImage", new Schema({
  image: String, alt: String, caption: String, tempStock: { type: Boolean, default: false },
  sortOrder: Number, published: { type: Boolean, default: true },
  // Public "Submit Your Catch" entries arrive unpublished with a private photo until an admin approves them.
  source: { type: String, default: "admin" }, species: String, location: String,
  submitterName: String, submitterInstagram: String, submitterEmail: { type: String, select: false },
}, ts));

export const FAQ = model("FAQ", new Schema({
  category: String, question: String, answer: String, sortOrder: Number,
  status: { type: String, enum: ["draft", "published"], default: "draft" },
}, ts));

export const PageContent = model("PageContent", new Schema({
  key: { type: String, required: true, unique: true }, // e.g. "shipping-returns"
  data: Mixed,
  published: { type: Boolean, default: false },
}, ts));

export const SiteSettings = model("SiteSettings", new Schema({
  key: { type: String, default: "site", unique: true },
  data: Mixed,
}, ts));

export const StoredUpload = model("StoredUpload", new Schema({
  folder: { type: String, required: true },
  filename: { type: String, required: true },
  mimeType: String, size: Number,
  data: { type: Buffer, required: true, select: false },
  isPrivate: { type: Boolean, default: false },
}, ts).index({ folder: 1, filename: 1 }, { unique: true }));

export const BaitProfile = model("BaitProfile", new Schema({
  name: String, slug: { type: String, unique: true }, image: String,
  sizes: [String], colors: [String], packCounts: [Number], priceCents: Number,
  compatibleProducts: [{ type: ObjectId, ref: "Product" }], published: { type: Boolean, default: false },
}, ts));

export const RateLimit = model("RateLimit", new Schema({
  key: { type: String, required: true, unique: true }, count: Number, resetAt: Date,
}, ts).index({ resetAt: 1 }, { expireAfterSeconds: 0 }));
