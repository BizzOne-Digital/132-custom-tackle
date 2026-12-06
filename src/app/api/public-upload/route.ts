import { connectDB } from "@/lib/db/connect";
import { StoredUpload } from "@/models";
import { PRIVATE_FOLDER, PUBLIC_MAX_BYTES, sniff, makeFilename } from "@/lib/uploads";
import { fail, handleError, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Restricted public upload for form reference photos. Stored PRIVATE; admin-only retrieval until approved. */
export async function POST(req: Request) {
  try {
    await rateLimit(`pubupload:${clientIp(req)}`, 6, 3600);
    const form = await req.formData();
    if (form.get("website_hp")) return fail("Rejected");
    const file = form.get("file");
    if (!(file instanceof File)) return fail("No file provided");
    if (file.size > PUBLIC_MAX_BYTES) return fail("File exceeds 5 MB");
    const buf = Buffer.from(await file.arrayBuffer());
    const type = sniff(buf, file.type);
    if (!type || type.mime === "image/gif") return fail("Please upload a PNG, JPEG or WEBP photo");
    await connectDB();
    const filename = makeFilename(type.ext);
    await StoredUpload.create({ folder: PRIVATE_FOLDER, filename, mimeType: type.mime, size: buf.length, data: buf, isPrivate: true });
    return Response.json({ success: true, ref: filename });
  } catch (e) { return handleError(e); }
}
