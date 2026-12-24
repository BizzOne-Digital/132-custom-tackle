import { z } from "zod";

const oid = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid id");
const s = (max = 200) => z.string().trim().max(max);
const req = (max = 200) => s(max).min(1, "Required");
const optId = oid.optional().or(z.literal("").transform(() => undefined));

export const cartItemSchema = z.object({
  productId: oid, variantId: oid,
  colorId: optId, headColorId: optId, skirtId: optId,
  quantity: z.number().int().min(1).max(50),
});
export const quoteSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  discountCode: s(40).optional(),
  shippingKey: s(40).optional(),
});

const address = z.object({
  line1: req(), line2: s().optional(), city: req(100), state: req(60), postalCode: req(20), country: req(60).default("US"),
});
export const checkoutSchema = quoteSchema.extend({
  customer: z.object({ name: req(120), email: z.string().email().max(200), phone: s(40).optional() }),
  shippingAddress: address,
  billingSame: z.boolean().default(true),
  billingAddress: address.optional(),
  notes: s(1000).optional(),
  idempotencyKey: z.string().min(10).max(80),
});

const spam = { website_hp: z.string().optional(), startedAt: z.number().optional() };
export const contactSchema = z.object({
  name: req(120), email: z.string().email(), phone: s(40).optional(), subject: req(200),
  inquiryType: z.enum(["General Inquiry", "Product Question", "Existing Order", "Custom Colors", "Wholesale", "Bait & Hook Fit Index"]),
  message: req(4000), ...spam,
});
export const wholesaleSchema = z.object({
  businessName: req(160), contactName: req(120), email: z.string().email(), phone: req(40),
  website: s(300).optional(), location: req(200), businessType: req(80), interestedProducts: s(1000).optional(),
  estimatedVolume: s(200).optional(), message: s(4000).optional(), ...spam,
});
export const customColorSchema = z.object({
  name: req(120), email: z.string().email(), phone: s(40).optional(), jigType: req(80), weight: s(40).optional(),
  hookPreference: s(80).optional(), desiredColor: req(400), quantity: req(40), referenceImage: s(300).optional(),
  instructions: s(4000).optional(), ...spam,
});
export const fitSubmissionSchema = z.object({
  name: req(120), email: z.string().email(), baitMaker: req(120), baitModel: req(120), baitLength: req(40),
  hookBrand: req(80), hookModel: req(80), hookSize: req(20), notes: s(2000).optional(), image: s(300).optional(), ...spam,
});
export const catchSubmissionSchema = z.object({
  name: req(120), email: z.string().email(), instagram: s(60).optional(), species: s(80).optional(), location: s(120).optional(),
  caption: s(300).optional(), image: z.string({ message: "Please attach your catch photo" }).regex(/^\d{10,16}-[a-f0-9]{16}\.(png|jpg|webp)$/, "Please attach your catch photo"),
  consent: z.literal(true, { message: "Please confirm we can share your photo" }), ...spam,
});
export const newsletterSchema = z.object({ email: z.string().email(), consent: z.literal(true), ...spam });
