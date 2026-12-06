import { connectDB } from "@/lib/db/connect";
import { StoredUpload } from "@/models";
import { ADMIN_FOLDERS, SAFE_NAME } from "@/lib/uploads";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await ctx.params;
  if (!(ADMIN_FOLDERS as readonly string[]).includes(folder) || !SAFE_NAME.test(filename)) {
    return new Response("Not found", { status: 404 });
  }
  await connectDB();
  const doc = await StoredUpload.findOne({ folder, filename, isPrivate: false }).select("+data mimeType size").lean();
  if (!doc) return new Response("Not found", { status: 404 });
  const data = Buffer.from(doc.data as unknown as Buffer);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": doc.mimeType || "application/octet-stream",
      "Content-Length": String(data.length),
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
