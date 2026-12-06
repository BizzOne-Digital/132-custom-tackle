import { revalidateTag } from "next/cache";
import { z } from "zod";
import { connectDB } from "@/lib/db/connect";
import { HookCompatibilityRule } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { HOOK_SIZES } from "@/lib/constants";
import { ok, handleError } from "@/lib/http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try { await requireAdminApi(req); await connectDB(); return ok({ rules: await HookCompatibilityRule.find().lean() }); } catch (e) { return handleError(e); }
}
export async function PUT(req: Request) {
  try {
    await requireAdminApi(req);
    const rules = z.array(z.object({ weightKey: z.string(), sizes: z.array(z.enum(HOOK_SIZES)) })).parse(await req.json());
    await connectDB();
    for (const r of rules) await HookCompatibilityRule.updateOne({ weightKey: r.weightKey }, { sizes: r.sizes }, { upsert: true });
    revalidateTag("catalog", "max");
    return ok();
  } catch (e) { return handleError(e); }
}
