import { connectDB } from "@/lib/db/connect";
import { StoredUpload } from "@/models";
import { PRIVATE_FOLDER, SAFE_NAME } from "@/lib/uploads";
import { getAdmin } from "@/lib/auth/session";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ filename: string }> }) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const { filename } = await ctx.params;
  if (!SAFE_NAME.test(filename)) return new Response("Not found", { status: 404 });
  await connectDB();
  const doc = await StoredUpload.findOne({ folder: PRIVATE_FOLDER, filename }).select("+data mimeType").lean();
  if (!doc) return new Response("Not found", { status: 404 });
  const data = Buffer.from(doc.data as unknown as Buffer);
  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": doc.mimeType || "image/jpeg", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
