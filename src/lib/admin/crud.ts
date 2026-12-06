import "server-only";
import mongoose from "mongoose";
import "@/models";
import { RESOURCE_MAP, IMAGE_REFS, type Resource, type Field } from "@/config/admin-resources";
import { HttpError } from "../http";
import { StoredUpload } from "@/models";
import { revalidateTag } from "next/cache";

export function getResource(key: string): Resource {
  const r = RESOURCE_MAP[key]; if (!r) throw new HttpError(404, "Unknown resource"); return r;
}
export const modelOf = (r: Resource) => mongoose.model(r.model);
export const privateSelect = (r: Resource) => r.fields.filter((f) => f.private).map((f) => `+${f.name}`).join(" ");

/** Whitelist + coerce incoming values per field config. */
export function sanitize(r: Resource, body: Record<string, unknown>, partial = false) {
  const out: Record<string, unknown> = {};
  for (const f of r.fields) {
    if (!(f.name in body)) { if (!partial && f.required) throw new HttpError(422, `${f.label} is required`); continue; }
    out[f.name] = coerce(f, body[f.name]);
    if (f.required && (out[f.name] === "" || out[f.name] == null)) throw new HttpError(422, `${f.label} is required`);
  }
  return out;
}
function coerce(f: Field, v: unknown): unknown {
  switch (f.type) {
    case "number": case "cents": { if (v === "" || v == null) return null; const n = Number(v); if (!Number.isFinite(n)) throw new HttpError(422, `Invalid ${f.label}`); return f.type === "cents" ? Math.round(n) : n; }
    case "boolean": return Boolean(v);
    case "ref": return v ? String(v) : null;
    case "refs": case "images": case "tags": return Array.isArray(v) ? v.map(String).filter(Boolean) : String(v || "").split(",").map((s) => s.trim()).filter(Boolean);
    case "date": return v ? new Date(String(v)) : null;
    case "specs": case "sizes": case "sections": return v;
    case "select": if (f.options && v && !f.options.includes(String(v))) throw new HttpError(422, `Invalid ${f.label}`); return v;
    default: return typeof v === "string" ? v.trim() : v;
  }
}

export function invalidate(r: Resource) {
  for (const t of r.tags) revalidateTag(t, "max");
}

/** After a successful save, delete replaced upload URLs only if nothing references them. */
export async function cleanupImages(oldUrls: string[], newUrls: string[]) {
  const removed = oldUrls.filter((u) => u?.startsWith("/api/uploads/") && !newUrls.includes(u));
  for (const url of removed) {
    if (await isReferenced(url)) continue;
    const [, , , folder, filename] = url.split("/");
    await StoredUpload.deleteOne({ folder, filename });
  }
}
export async function isReferenced(url: string) {
  for (const { model, field } of IMAGE_REFS) {
    if (await mongoose.model(model).exists({ [field]: url })) return true;
  }
  const { SiteSettings } = await import("@/models");
  const s = await SiteSettings.findOne({ key: "site" }).lean();
  return JSON.stringify(s?.data ?? {}).includes(url);
}
export function imageUrls(r: Resource, doc: Record<string, unknown> | null) {
  if (!doc) return [];
  return r.fields.filter((f) => f.type === "image" || f.type === "images").flatMap((f) => ([] as unknown[]).concat(doc[f.name] ?? [])).map(String);
}
