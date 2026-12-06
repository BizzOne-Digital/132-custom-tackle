import { unstable_cache } from "next/cache";
import { connectDB, isDbConfigured } from "./db/connect";
import { SiteSettings } from "@/models";
import { DEFAULT_SETTINGS, type SiteSettingsData } from "@/config/site";

function merge<T>(base: T, over: unknown): T {
  if (!over || typeof over !== "object" || Array.isArray(base)) return (over as T) ?? base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over as Record<string, unknown>)) {
    const b = (base as Record<string, unknown>)[k];
    out[k] = b && typeof b === "object" && !Array.isArray(b) ? merge(b, v) : v;
  }
  return out as T;
}

export async function getSettingsUncached(): Promise<SiteSettingsData> {
  if (!isDbConfigured()) return DEFAULT_SETTINGS;
  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: "site" }).lean();
    return merge(DEFAULT_SETTINGS, doc?.data);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export const getSettings = unstable_cache(getSettingsUncached, ["site-settings"], { tags: ["settings"], revalidate: 3600 });
