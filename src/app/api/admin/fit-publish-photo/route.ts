import { z } from "zod";
import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/connect";
import { StoredUpload, FitIndexEntry } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { PRIVATE_FOLDER, SAFE_NAME } from "@/lib/uploads";
import { ok, fail, handleError } from "@/lib/http";
export const runtime = "nodejs";

/** Move an approved submission's private photo into the public gallery folder. */
export async function POST(req: Request) {
  try {
    await requireAdminApi(req);
    const { id } = z.object({ id: z.string() }).parse(await req.json());
    await connectDB();
    const e = await FitIndexEntry.findById(id).lean();
    if (!e?.image || !SAFE_NAME.test(e.image)) return fail("No private photo on this entry");
    if (e.status !== "approved") return fail("Approve the entry first");
    await StoredUpload.updateOne({ folder: PRIVATE_FOLDER, filename: e.image }, { folder: "gallery", isPrivate: false });
    await FitIndexEntry.updateOne({ _id: id }, { image: `/api/uploads/gallery/${e.image}` });
    revalidateTag("fit", "max");
    return ok();
  } catch (e) { return handleError(e); }
}
