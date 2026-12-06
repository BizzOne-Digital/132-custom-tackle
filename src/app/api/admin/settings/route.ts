import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db/connect";
import { SiteSettings } from "@/models";
import { requireAdminApi } from "@/lib/auth/session";
import { getSettingsUncached } from "@/lib/settings";
import { ok, handleError } from "@/lib/http";
import { cleanupImages } from "@/lib/admin/crud";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try { await requireAdminApi(req); return ok({ settings: await getSettingsUncached() }); } catch (e) { return handleError(e); }
}
export async function PUT(req: Request) {
  try {
    await requireAdminApi(req);
    const data = await req.json();
    await connectDB();
    const before = await getSettingsUncached();
    await SiteSettings.updateOne({ key: "site" }, { data }, { upsert: true });
    await cleanupImages([before.hero.image, before.hero.mobileImage, before.logo].filter(Boolean), [data?.hero?.image, data?.hero?.mobileImage, data?.logo].filter(Boolean));
    revalidateTag("settings", "max");
    return ok({ settings: await getSettingsUncached() });
  } catch (e) { return handleError(e); }
}
