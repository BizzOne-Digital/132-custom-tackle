import { connectDB } from "@/lib/db/connect";
import { expireStaleOrders } from "@/lib/inventory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Hook to a Vercel Cron (free tier: daily). Also runs lazily on each checkout. */
export async function GET(req: Request) {
  if (process.env.CRON_SECRET && req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  await connectDB();
  return Response.json({ expired: await expireStaleOrders() });
}
