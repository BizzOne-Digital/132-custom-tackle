import { formHandler } from "@/lib/forms";
import { contactSchema } from "@/lib/validation/schemas";
import { ContactMessage } from "@/models";
export const runtime = "nodejs";
export const POST = formHandler({
  name: "contact", schema: contactSchema,
  save: ({ website_hp: _h, startedAt: _s, ...d }) => ContactMessage.create(d),
  notify: (d) => [`New contact: ${d.inquiryType}`, [["Name", d.name], ["Email", d.email], ["Phone", d.phone], ["Subject", d.subject], ["Message", d.message]]],
  onEmail: (id, emailStatus) => ContactMessage.updateOne({ _id: id }, { emailStatus }),
  message: "Thanks for reaching out. We'll get back to you soon.",
});
