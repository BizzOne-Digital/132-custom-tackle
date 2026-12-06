import { connectDB } from "./db/connect";
import { RateLimit } from "@/models";
import { HttpError } from "./http";

/** Mongo-backed fixed-window rate limiter (works across serverless instances). */
export async function rateLimit(key: string, limit: number, windowSec: number) {
  await connectDB();
  const now = new Date();
  const doc = await RateLimit.findOneAndUpdate(
    { key, resetAt: { $gt: now } },
    { $inc: { count: 1 } },
    { returnDocument: "after" }
  ).lean();
  if (doc) {
    if ((doc.count ?? 0) > limit) throw new HttpError(429, "Too many requests. Please wait and try again.");
    return;
  }
  await RateLimit.findOneAndUpdate(
    { key },
    { count: 1, resetAt: new Date(now.getTime() + windowSec * 1000) },
    { upsert: true }
  );
}

/** Honeypot + minimum fill-time spam check. */
export function spamCheck(body: { website_hp?: string; startedAt?: number }) {
  if (body.website_hp) throw new HttpError(400, "Submission rejected.");
  if (body.startedAt && Date.now() - body.startedAt < 2500) throw new HttpError(400, "Submission rejected.");
}
