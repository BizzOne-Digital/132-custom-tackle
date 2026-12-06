import { formHandler } from "@/lib/forms";
import { fitSubmissionSchema } from "@/lib/validation/schemas";
import { FitIndexEntry } from "@/models";
export const runtime = "nodejs";
export const POST = formHandler({
  name: "fit", schema: fitSubmissionSchema,
  save: (d) => FitIndexEntry.create({
    baitMaker: d.baitMaker, baitModel: d.baitModel, baitLength: d.baitLength, hookBrand: d.hookBrand,
    hookModel: d.hookModel, hookSize: d.hookSize, notes: d.notes, image: d.image,
    submitter: { name: d.name, email: d.email }, status: "pending", published: false, source: "public",
  }),
  notify: (d) => [`Fit Index submission: ${d.baitMaker} ${d.baitModel}`, [["From", d.name], ["Hook", `${d.hookBrand} ${d.hookModel} ${d.hookSize}`]]],
  message: "Thanks! Your fit was submitted and will be reviewed before publishing.",
});
