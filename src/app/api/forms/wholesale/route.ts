import { formHandler } from "@/lib/forms";
import { wholesaleSchema } from "@/lib/validation/schemas";
import { WholesaleInquiry } from "@/models";
export const runtime = "nodejs";
export const POST = formHandler({
  name: "wholesale", schema: wholesaleSchema,
  save: ({ website_hp: _h, startedAt: _s, ...d }) => WholesaleInquiry.create(d),
  notify: (d) => [`Wholesale inquiry: ${d.businessName}`, [["Business", d.businessName], ["Contact", d.contactName], ["Email", d.email], ["Phone", d.phone], ["Type", d.businessType], ["Location", d.location], ["Volume", d.estimatedVolume]]],
  onEmail: (id, emailStatus) => WholesaleInquiry.updateOne({ _id: id }, { emailStatus }),
  message: "Thanks! Our team will review your inquiry and reach out directly.",
});
