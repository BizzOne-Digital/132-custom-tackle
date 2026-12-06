import "server-only";
import crypto from "crypto";

export const ADMIN_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export const PRIVATE_FOLDER = "submissions";
export const MAX_BYTES = 8 * 1024 * 1024;
export const PUBLIC_MAX_BYTES = 5 * 1024 * 1024;

const SIGS: { mime: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { mime: "image/png", ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: "image/jpeg", ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: "image/gif", ext: "gif", test: (b) => ["GIF87a", "GIF89a"].includes(b.subarray(0, 6).toString("ascii")) },
  { mime: "image/webp", ext: "webp", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
];

/** Validates declared MIME AND actual magic bytes. Returns detected type or null. */
export function sniff(buf: Buffer, declared: string) {
  const hit = SIGS.find((s) => s.test(buf));
  if (!hit || hit.mime !== declared) return null;
  return hit;
}

export const makeFilename = (ext: string) => `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${ext}`;
export const SAFE_NAME = /^\d{10,16}-[a-f0-9]{16}\.(png|jpg|gif|webp)$/;
