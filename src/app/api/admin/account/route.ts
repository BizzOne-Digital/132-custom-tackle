import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { AdminUser, AdminSession } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { ok, fail, handleError } from "@/lib/http";
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const admin = await requireAdminApi(req);
    const body = z.object({ current: z.string(), next: z.string().min(12, "Use at least 12 characters"), revokeOthers: z.boolean().optional() }).parse(await req.json());
    await connectDB();
    const u = await AdminUser.findById(admin.id).select("+passwordHash");
    if (!u || !(await verifyPassword(body.current, u.passwordHash))) return fail("Current password is incorrect.", 401);
    u.passwordHash = await hashPassword(body.next); await u.save();
    if (body.revokeOthers) await AdminSession.updateMany({ user: u._id }, { revokedAt: new Date() });
    return ok({ message: body.revokeOthers ? "Password changed. All sessions signed out." : "Password changed." });
  } catch (e) { return handleError(e); }
}
