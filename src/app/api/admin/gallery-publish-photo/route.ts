import { z } from "zod";
import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/connect";
import { StoredUpload, GalleryImage } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { PRIVATE_FOLDER, SAFE_NAME } from "@/lib/uploads";
import { ok, fail, handleError } from "@/lib/http";
export const runtime = "nodejs";

/** Approve a "Submit Your Catch" entry: move its private photo to the public gallery folder and publish it. */
export async function POST(req: Request) {
  try {
    await requireAdminApi(req);
    const { id } = z.object({ id: z.string() }).parse(await req.json());
    await connectDB();
    const g = await GalleryImage.findById(id).lean();
    if (!g?.image || !SAFE_NAME.test(g.image)) return fail("No private photo on this entry");
    await StoredUpload.updateOne({ folder: PRIVATE_FOLDER, filename: g.image }, { folder: "gallery", isPrivate: false });
    await GalleryImage.updateOne({ _id: id }, { image: `/api/uploads/gallery/${g.image}`, published: true });
    revalidateTag("gallery", "max");
    return ok();
  } catch (e) { return handleError(e); }
}
