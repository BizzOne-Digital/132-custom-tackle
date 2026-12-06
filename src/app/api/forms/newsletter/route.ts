import { formHandler } from "@/lib/forms";
import { newsletterSchema } from "@/lib/validation/schemas";
import { NewsletterSubscriber } from "@/models";
export const runtime = "nodejs";
export const POST = formHandler({
  name: "newsletter", schema: newsletterSchema, limit: 5,
  save: (d) => NewsletterSubscriber.findOneAndUpdate(
    { email: d.email.toLowerCase() }, { consentAt: new Date(), active: true, source: "website" }, { upsert: true, returnDocument: "after" }
  ) as never,
  message: "You're in. Watch for new drops and collabs.",
});
