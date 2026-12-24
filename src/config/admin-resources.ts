/** Shared (client + server) admin resource registry. Drives generic CRUD UI + API whitelist. */
export type FieldType = "text" | "textarea" | "number" | "cents" | "boolean" | "select" | "ref" | "refs" | "image" | "images" | "color" | "tags" | "date" | "specs" | "sizes" | "sections";
export type Field = {
  name: string; label: string; type: FieldType; required?: boolean; options?: string[]; ref?: string; refLabel?: string;
  private?: boolean; help?: string; folder?: "products" | "gallery" | "pages" | "misc"; list?: boolean;
};
export type Resource = {
  key: string; label: string; model: string; group: string; fields: Field[]; search?: string[];
  sort?: Record<string, 1 | -1>; tags: string[]; readonly?: boolean; noCreate?: boolean; filter?: Record<string, unknown>; titleField: string;
};

const pub = (list = true): Field => ({ name: "published", label: "Published", type: "boolean", list });
const active = (): Field => ({ name: "active", label: "Active", type: "boolean", list: true });

export const RESOURCES: Resource[] = [
  { key: "products", label: "Products", model: "Product", group: "Catalog", titleField: "name", search: ["name", "slug"], tags: ["catalog", "builder"], sort: { sortOrder: 1, createdAt: -1 }, fields: [
    { name: "name", label: "Name", type: "text", required: true, list: true },
    { name: "slug", label: "Slug", type: "text", required: true, list: true, help: "URL: /shop/your-slug" },
    { name: "family", label: "Family", type: "select", options: ["swing", "swim", "bait"], required: true, list: true },
    { name: "category", label: "Category", type: "ref", ref: "categories", refLabel: "name" },
    { name: "collections", label: "Collections", type: "tags", help: "limited-drops, collab-packs" },
    { name: "shortDescription", label: "Short description", type: "textarea" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "specs", label: "Specifications", type: "specs" },
    { name: "images", label: "Images", type: "images", folder: "products" },
    { name: "colors", label: "Stock paint colors (swing)", type: "refs", ref: "colors", refLabel: "name" },
    { name: "headColors", label: "Head colors (swim)", type: "refs", ref: "colors", refLabel: "name" },
    { name: "skirts", label: "Skirt patterns (swim)", type: "refs", ref: "skirts", refLabel: "name" },
    { name: "customBuildable", label: "Used by Jig Builder", type: "boolean" },
    { name: "featured", label: "Featured", type: "boolean", list: true },
    { name: "priceApproved", label: "Prices approved by client", type: "boolean", list: true },
    pub(), { name: "archived", label: "Archived", type: "boolean" },
    { name: "sortOrder", label: "Sort order", type: "number" },
    { name: "seoTitle", label: "SEO title", type: "text" }, { name: "seoDescription", label: "SEO description", type: "textarea" },
  ] },
  { key: "categories", label: "Categories", model: "Category", group: "Catalog", titleField: "name", tags: ["catalog"], sort: { sortOrder: 1 }, fields: [
    { name: "name", label: "Name", type: "text", required: true, list: true }, { name: "slug", label: "Slug", type: "text", required: true, list: true },
    { name: "family", label: "Family", type: "select", options: ["swing", "swim", "collection"], required: true, list: true },
    { name: "description", label: "Description", type: "textarea" }, { name: "bannerImage", label: "Banner image", type: "image", folder: "pages" },
    { name: "sortOrder", label: "Sort order", type: "number" }, pub(),
  ] },
  { key: "variants", label: "Product Variants", model: "ProductVariant", group: "Catalog", titleField: "variantKey", search: ["variantKey"], tags: ["catalog", "builder"], sort: { createdAt: -1 }, fields: [
    { name: "product", label: "Product", type: "ref", ref: "products", refLabel: "name", required: true, list: true },
    { name: "variantKey", label: "Variant key", type: "text", required: true, list: true },
    { name: "weightKey", label: "Weight key", type: "text", required: true, list: true },
    { name: "hookModelKey", label: "Hook model key", type: "text", list: true },
    { name: "hookSize", label: "Hook size", type: "text", required: true, list: true },
    { name: "packKey", label: "Pack key", type: "text", required: true },
    { name: "priceCents", label: "Price", type: "cents", required: true, list: true },
    { name: "stock", label: "Stock", type: "number", list: true },
    { name: "approved", label: "Approved", type: "boolean", list: true }, active(),
    { name: "productionSku", label: "Production SKU (private)", type: "text", private: true },
  ] },
  { key: "weights", label: "Jig Weights", model: "JigWeight", group: "Jig Builder", titleField: "label", tags: ["catalog", "builder"], sort: { sortOrder: 1 }, fields: [
    { name: "key", label: "Key (stable id)", type: "text", required: true, list: true }, { name: "label", label: "Display label", type: "text", required: true, list: true },
    { name: "ounces", label: "Ounces", type: "number", required: true, list: true }, { name: "sortOrder", label: "Sort order", type: "number" }, active(),
  ] },
  { key: "hook-models", label: "Hook Models", model: "HookModel", group: "Jig Builder", titleField: "name", tags: ["catalog", "builder"], fields: [
    { name: "key", label: "Key", type: "text", required: true, list: true }, { name: "name", label: "Name (customer-facing)", type: "text", required: true, list: true, help: "Shown in the builder. Do not include model numbers, e.g. BKK Strong 3X." },
    { name: "descriptor", label: "Descriptor", type: "text", list: true, help: "Optional, shown in brackets after the name. Leave blank if the name already says it." }, { name: "sortOrder", label: "Display order", type: "number", list: true }, { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Image", type: "image", folder: "products" },
    { name: "sizes", label: "Approved sizes for this model", type: "sizes", help: "Compatibility ≠ availability. Enable only sizes with confirmed stock & cost. 6/0 and 7/0 stay off until confirmed." },
    active(),
  ] },
  { key: "packs", label: "Pack Options", model: "PackOption", group: "Jig Builder", titleField: "label", tags: ["catalog", "builder"], fields: [
    { name: "key", label: "Key", type: "text", required: true, list: true }, { name: "label", label: "Label", type: "text", required: true, list: true },
    { name: "count", label: "Count", type: "number", required: true, list: true }, { name: "kind", label: "Kind", type: "select", options: ["single", "pack", "mix", "bulk"], list: true }, active(),
  ] },
  { key: "colors", label: "Color Library", model: "PaintColor", group: "Jig Builder", titleField: "name", search: ["name"], tags: ["catalog", "builder"], fields: [
    { name: "name", label: "Public color name", type: "text", required: true, list: true }, { name: "slug", label: "Slug", type: "text", required: true },
    { name: "swatch", label: "Public swatch", type: "color", list: true }, { name: "finishImage", label: "Finish photo", type: "image", folder: "products" },
    { name: "kind", label: "Kind", type: "select", options: ["stock", "head"], list: true }, active(),
    { name: "privateSku", label: "Private color SKU", type: "text", private: true, list: true, help: "e.g. 132-PT-74. Never exposed publicly." },
    { name: "supplier", label: "Paint supplier (private)", type: "text", private: true },
    { name: "supplierColorNumber", label: "Supplier color # (private)", type: "text", private: true },
    { name: "privateNotes", label: "Private notes", type: "textarea", private: true },
  ] },
  { key: "skirts", label: "Skirt Patterns", model: "SkirtPattern", group: "Jig Builder", titleField: "name", tags: ["catalog"], fields: [
    { name: "name", label: "Name", type: "text", required: true, list: true }, { name: "slug", label: "Slug", type: "text", required: true },
    { name: "image", label: "Photo", type: "image", folder: "products" }, { name: "stock", label: "Inventory", type: "number", list: true }, active(),
  ] },
  { key: "custom-color-requests", label: "Custom Color Requests", model: "CustomColorRequest", group: "Inbox", titleField: "name", search: ["name", "email"], noCreate: true, tags: [], sort: { createdAt: -1 }, fields: [
    { name: "status", label: "Status", type: "select", options: ["new", "reviewing", "quoted", "approved", "closed"], list: true },
    { name: "name", label: "Name", type: "text", list: true }, { name: "email", label: "Email", type: "text", list: true }, { name: "phone", label: "Phone", type: "text" },
    { name: "jigType", label: "Jig type", type: "text", list: true }, { name: "weight", label: "Weight", type: "text" }, { name: "hookPreference", label: "Hook", type: "text" },
    { name: "desiredColor", label: "Desired color", type: "text" }, { name: "quantity", label: "Quantity", type: "text" },
    { name: "referenceImage", label: "Reference photo", type: "text", help: "Private upload — open via link below" }, { name: "instructions", label: "Instructions", type: "textarea" },
    { name: "adminNotes", label: "Admin notes", type: "textarea" }, { name: "emailStatus", label: "Email status", type: "text" },
  ] },
  { key: "finishes", label: "Finish Gallery", model: "FinishGallery", group: "Content", titleField: "title", tags: ["finishes"], fields: [
    { name: "title", label: "Title", type: "text", required: true, list: true }, { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Image", type: "image", folder: "gallery" }, { name: "sortOrder", label: "Sort", type: "number" }, pub(),
  ] },
  { key: "fit-index", label: "Fit Index Entries", model: "FitIndexEntry", group: "Fit Index", titleField: "baitModel", search: ["baitMaker", "baitModel"], tags: ["fit", "catalog"], sort: { createdAt: -1 }, fields: [
    { name: "status", label: "Status", type: "select", options: ["pending", "approved", "rejected"], list: true }, pub(),
    { name: "baitMaker", label: "Bait maker", type: "text", required: true, list: true }, { name: "baitModel", label: "Bait model", type: "text", required: true, list: true },
    { name: "baitLength", label: "Bait length", type: "text", list: true }, { name: "hookBrand", label: "Hook brand", type: "text" }, { name: "hookModel", label: "Hook model", type: "text" },
    { name: "hookSize", label: "Hook size", type: "text", list: true }, { name: "notes", label: "Fit notes", type: "textarea" },
    { name: "image", label: "Rigged photo (public)", type: "image", folder: "gallery" },
    { name: "compatibleProducts", label: "Compatible 132 products", type: "refs", ref: "products", refLabel: "name" },
    { name: "demo", label: "Demo record (never publish)", type: "boolean" },
  ] },
  { key: "wholesale", label: "Wholesale Inquiries", model: "WholesaleInquiry", group: "Inbox", titleField: "businessName", search: ["businessName", "email"], noCreate: true, tags: [], sort: { createdAt: -1 }, fields: [
    { name: "status", label: "Status", type: "select", options: ["new", "contacted", "approved", "declined"], list: true },
    { name: "businessName", label: "Business", type: "text", list: true }, { name: "contactName", label: "Contact", type: "text", list: true }, { name: "email", label: "Email", type: "text", list: true },
    { name: "phone", label: "Phone", type: "text" }, { name: "website", label: "Website", type: "text" }, { name: "location", label: "Location", type: "text" },
    { name: "businessType", label: "Type", type: "text", list: true }, { name: "interestedProducts", label: "Interested products", type: "textarea" },
    { name: "estimatedVolume", label: "Volume", type: "text" }, { name: "message", label: "Message", type: "textarea" }, { name: "adminNotes", label: "Admin notes", type: "textarea" },
  ] },
  { key: "contact", label: "Contact Messages", model: "ContactMessage", group: "Inbox", titleField: "subject", search: ["name", "email", "subject"], noCreate: true, tags: [], sort: { createdAt: -1 }, fields: [
    { name: "status", label: "Status", type: "select", options: ["new", "replied", "closed"], list: true },
    { name: "name", label: "Name", type: "text", list: true }, { name: "email", label: "Email", type: "text", list: true }, { name: "phone", label: "Phone", type: "text" },
    { name: "inquiryType", label: "Type", type: "text", list: true }, { name: "subject", label: "Subject", type: "text", list: true }, { name: "message", label: "Message", type: "textarea" },
    { name: "adminNotes", label: "Admin notes", type: "textarea" },
  ] },
  { key: "discounts", label: "Discount Codes", model: "DiscountCode", group: "Sales", titleField: "code", search: ["code"], tags: [], fields: [
    { name: "code", label: "Code", type: "text", required: true, list: true }, { name: "type", label: "Type", type: "select", options: ["percent", "fixed"], required: true, list: true },
    { name: "value", label: "Value (percent, or cents for fixed)", type: "number", required: true, list: true },
    { name: "minSubtotalCents", label: "Minimum subtotal", type: "cents" }, { name: "startsAt", label: "Starts", type: "date" }, { name: "endsAt", label: "Ends", type: "date", list: true },
    { name: "usageLimit", label: "Usage limit", type: "number" }, { name: "usedCount", label: "Used", type: "number", list: true },
    { name: "productIds", label: "Restrict to products", type: "refs", ref: "products", refLabel: "name" }, { name: "families", label: "Restrict to families", type: "tags", help: "swing, swim" },
    active(),
  ] },
  { key: "gallery", label: "Fishing Gallery", model: "GalleryImage", group: "Content", titleField: "alt", tags: ["gallery"], sort: { sortOrder: 1 }, fields: [
    { name: "image", label: "Image", type: "image", folder: "gallery", required: true, list: true }, { name: "alt", label: "Alt text", type: "text", required: true, list: true },
    { name: "caption", label: "Caption", type: "text" },
    { name: "source", label: "Source", type: "select", options: ["admin", "public"], list: true, help: "public = sent through Submit Your Catch. Use “Approve & publish” to make its photo public." },
    { name: "species", label: "Species", type: "text" }, { name: "location", label: "Location", type: "text" },
    { name: "submitterName", label: "Submitted by", type: "text" }, { name: "submitterInstagram", label: "Submitter Instagram", type: "text" },
    { name: "tempStock", label: "Temporary stock image", type: "boolean", list: true }, { name: "sortOrder", label: "Sort", type: "number" }, pub(),
  ] },
  { key: "faq", label: "FAQ", model: "FAQ", group: "Content", titleField: "question", search: ["question"], tags: ["faq"], sort: { category: 1, sortOrder: 1 }, fields: [
    { name: "category", label: "Category", type: "text", list: true }, { name: "question", label: "Question", type: "text", required: true, list: true },
    { name: "answer", label: "Answer", type: "textarea" }, { name: "sortOrder", label: "Sort", type: "number" },
    { name: "status", label: "Status", type: "select", options: ["draft", "published"], list: true, help: "Unconfirmed policy answers must stay draft." },
  ] },
  { key: "pages", label: "Page Content", model: "PageContent", group: "Content", titleField: "key", tags: ["pages"], fields: [
    { name: "key", label: "Page key", type: "text", required: true, list: true, help: "e.g. shipping-returns" },
    { name: "data", label: "Sections", type: "sections" }, pub(),
  ] },
  { key: "subscribers", label: "Newsletter Subscribers", model: "NewsletterSubscriber", group: "Sales", titleField: "email", search: ["email"], noCreate: true, tags: [], sort: { createdAt: -1 }, fields: [
    { name: "email", label: "Email", type: "text", list: true }, { name: "source", label: "Source", type: "text", list: true }, active(),
  ] },
  { key: "bait-profiles", label: "Baitworks Profiles", model: "BaitProfile", group: "Optional", titleField: "name", tags: [], fields: [
    { name: "name", label: "Name", type: "text", required: true, list: true }, { name: "slug", label: "Slug", type: "text", required: true },
    { name: "image", label: "Image", type: "image", folder: "products" }, { name: "sizes", label: "Sizes", type: "tags" }, { name: "colors", label: "Colors", type: "tags" },
    { name: "compatibleProducts", label: "Compatible jigs", type: "refs", ref: "products", refLabel: "name" }, pub(),
  ] },
];

export const RESOURCE_MAP = Object.fromEntries(RESOURCES.map((r) => [r.key, r]));

/** Image fields referenced anywhere — used for orphan checks. */
export const IMAGE_REFS = RESOURCES.flatMap((r) => r.fields.filter((f) => f.type === "image" || f.type === "images").map((f) => ({ model: r.model, field: f.name })));
