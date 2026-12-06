import { formHandler } from "@/lib/forms";
import { customColorSchema } from "@/lib/validation/schemas";
import { CustomColorRequest } from "@/models";
export const runtime = "nodejs";
export const POST = formHandler({
  name: "custom-color", schema: customColorSchema,
  save: ({ website_hp: _h, startedAt: _s, ...d }) => CustomColorRequest.create(d),
  notify: (d) => [`Custom color request from ${d.name}`, [["Email", d.email], ["Jig", d.jigType], ["Weight", d.weight], ["Color", d.desiredColor], ["Qty", d.quantity]]],
  onEmail: (id, emailStatus) => CustomColorRequest.updateOne({ _id: id }, { emailStatus }),
  message: "Request received. We'll review it and follow up with a custom quote.",
});
