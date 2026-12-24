import { formHandler } from "@/lib/forms";
import { catchSubmissionSchema } from "@/lib/validation/schemas";
import { GalleryImage } from "@/models";
export const runtime = "nodejs";
export const POST = formHandler({
  name: "catch", schema: catchSubmissionSchema,
  save: (d) => GalleryImage.create({
    image: d.image, alt: [d.species || "Catch", d.location ? `at ${d.location}` : "", `by ${d.name}`].filter(Boolean).join(" "),
    caption: d.caption, species: d.species, location: d.location, source: "public", published: false, sortOrder: 0,
    submitterName: d.name, submitterEmail: d.email, submitterInstagram: d.instagram?.replace(/^@/, ""),
  }),
  notify: (d) => [`New catch photo from ${d.name}`, [["From", d.name], ["Species", d.species || "—"], ["Location", d.location || "—"]]],
  message: "Thanks! Your catch was submitted and will appear in the gallery once it's reviewed.",
});
