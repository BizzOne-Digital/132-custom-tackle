import { connectDB } from "@/lib/db/connect";
import { StoredUpload, CustomColorRequest, FitIndexEntry } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { isReferenced } from "@/lib/admin/crud";
import { PRIVATE_FOLDER } from "@/lib/uploads";
import { ok, handleError } from "@/lib/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Orphan cleanup: public uploads with no references (older than 1 day) and abandoned private submissions (older than 7 days). */
export async function POST(req: Request) {
  try {
    await requireAdminApi(req); await connectDB();
    const dryRun = new URL(req.url).searchParams.get("dry") === "1";
    const dayAgo = new Date(Date.now() - 864e5), weekAgo = new Date(Date.now() - 7 * 864e5);
    const removed: string[] = [];
    const pub = await StoredUpload.find({ isPrivate: false, createdAt: { $lt: dayAgo } }).select("folder filename").lean();
    for (const u of pub) { const url = `/api/uploads/${u.folder}/${u.filename}`; if (!(await isReferenced(url))) { removed.push(url); if (!dryRun) await StoredUpload.deleteOne({ _id: u._id }); } }
    const priv = await StoredUpload.find({ folder: PRIVATE_FOLDER, createdAt: { $lt: weekAgo } }).select("filename").lean();
    for (const u of priv) {
      const used = await CustomColorRequest.exists({ referenceImage: u.filename, status: { $ne: "closed" } }) || await FitIndexEntry.exists({ image: u.filename, status: "pending" });
      if (!used) { removed.push(`private:${u.filename}`); if (!dryRun) await StoredUpload.deleteOne({ _id: u._id }); }
    }
    return ok({ removed, dryRun });
  } catch (e) { return handleError(e); }
}
