import { connectDB } from "@/lib/db/connect";
import { StoredUpload } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { ADMIN_FOLDERS, MAX_BYTES, sniff, makeFilename } from "@/lib/uploads";
import { fail, handleError } from "@/lib/http";

export const runtime = "nodejs";

/** Admin-only image upload. Binary stored in MongoDB — never the filesystem. */
export async function POST(req: Request) {
  try {
    await requireAdminApi(req);
    const form = await req.formData();
    const file = form.get("file");
    const folder = String(form.get("folder") || "");
    if (!(ADMIN_FOLDERS as readonly string[]).includes(folder)) return fail("Invalid folder");
    if (!(file instanceof File)) return fail("No file provided");
    if (file.size > MAX_BYTES) return fail("File exceeds 8 MB");
    const buf = Buffer.from(await file.arrayBuffer());
    const type = sniff(buf, file.type);
    if (!type) return fail("Unsupported or mismatched image type (PNG, JPEG, WEBP, GIF only)");
    await connectDB();
    const filename = makeFilename(type.ext);
    await StoredUpload.create({ folder, filename, mimeType: type.mime, size: buf.length, data: buf });
    return Response.json({ success: true, url: `/api/uploads/${folder}/${filename}`, filename, size: buf.length, folder });
  } catch (e) { return handleError(e); }
}
