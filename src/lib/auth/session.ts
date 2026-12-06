import "server-only";
import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "../db/connect";
import { AdminSession, AdminUser } from "@/models";
import { HttpError } from "../http";

export const SESSION_COOKIE = "ct132_admin";
const SESSION_DAYS = 7;

const hash = (t: string) =>
  crypto.createHmac("sha256", process.env.AUTH_SECRET || "dev-only-secret").update(t).digest("hex");

export async function createSession(userId: string, ip?: string) {
  if (!process.env.AUTH_SECRET && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET missing");
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await AdminSession.create({ tokenHash: hash(token), user: userId, expiresAt, csrf: crypto.randomBytes(16).toString("hex"), ip });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await AdminSession.updateOne({ tokenHash: hash(token) }, { revokedAt: new Date() });
  }
  jar.delete(SESSION_COOKIE);
}

export async function getAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await connectDB();
  const s = await AdminSession.findOne({ tokenHash: hash(token), revokedAt: null, expiresAt: { $gt: new Date() } }).lean();
  if (!s) return null;
  const user = await AdminUser.findOne({ _id: s.user, active: true }).lean();
  return user ? { id: String(user._id), email: user.email, name: user.name } : null;
}

/** For admin pages. */
export async function requireAdminPage() {
  const a = await getAdmin();
  if (!a) redirect("/admin/login");
  return a;
}

/** For admin API routes: auth + same-origin check on mutations (CSRF defense). */
export async function requireAdminApi(req: Request) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) throw new HttpError(403, "Forbidden");
  }
  const a = await getAdmin();
  if (!a) throw new HttpError(401, "Unauthorized");
  return a;
}
