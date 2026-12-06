/** Creates or resets an admin from ADMIN_EMAIL / ADMIN_INITIAL_PASSWORD. Never hardcodes credentials. */
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../src/lib/db/connect";
import { AdminUser } from "../src/models";

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim(); const pw = process.env.ADMIN_INITIAL_PASSWORD;
  if (!email || !pw) throw new Error("Set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD in .env.local / .env");
  if (pw.length < 12) throw new Error("ADMIN_INITIAL_PASSWORD must be at least 12 characters");
  await connectDB();
  await AdminUser.updateOne({ email }, { $set: { email, passwordHash: await bcrypt.hash(pw, 12), active: true } }, { upsert: true });
  console.log(`Admin ready: ${email}. Remove ADMIN_INITIAL_PASSWORD from your env and change the password in /admin/account.`);
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message); process.exit(1); });
