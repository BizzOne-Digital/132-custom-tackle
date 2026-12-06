import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { AdminUser } from "@/models";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { rateLimit } from "@/lib/rate-limit";
import { ok, fail, handleError, clientIp } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);
    await rateLimit(`login:${ip}`, 8, 900);
    const { email, password } = z.object({ email: z.string().email(), password: z.string().min(1).max(200) }).parse(await req.json());
    await rateLimit(`login-user:${email.toLowerCase()}`, 10, 900);
    await connectDB();
    const user = await AdminUser.findOne({ email: email.toLowerCase(), active: true }).select("+passwordHash");
    // constant-ish time: always run a hash compare
    const valid = await verifyPassword(password, user?.passwordHash ?? "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva");
    if (!user || !valid) return fail("Invalid email or password.", 401);
    await createSession(String(user._id), ip);
    await AdminUser.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
    return ok();
  } catch (e) { return handleError(e); }
}
