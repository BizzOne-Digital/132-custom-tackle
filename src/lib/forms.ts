import "server-only";
import type { ZodTypeAny, z } from "zod";
import { connectDB } from "./db/connect";
import { ok, handleError, clientIp } from "./http";
import { rateLimit, spamCheck } from "./rate-limit";
import { notifyAdmin } from "./email";

/** Shared pipeline: rate limit → validate → spam check → store → notify. */
export function formHandler<S extends ZodTypeAny>(opts: {
  name: string; schema: S; limit?: number;
  save: (data: z.infer<S>) => Promise<{ _id: unknown; updateOne?: unknown }>;
  notify?: (data: z.infer<S>) => [string, [string, unknown][]];
  onEmail?: (id: unknown, status: string) => Promise<unknown>;
  message?: string;
}) {
  return async function POST(req: Request) {
    try {
      await connectDB();
      await rateLimit(`form:${opts.name}:${clientIp(req)}`, opts.limit ?? 5, 3600);
      const data = opts.schema.parse(await req.json());
      spamCheck(data as { website_hp?: string; startedAt?: number });
      const doc = await opts.save(data);
      if (opts.notify) {
        const [subject, rows] = opts.notify(data);
        const status = await notifyAdmin(subject, rows);
        await opts.onEmail?.(doc._id, status);
      }
      return ok({ message: opts.message ?? "Thanks — we received your message." });
    } catch (e) { return handleError(e); }
  };
}
