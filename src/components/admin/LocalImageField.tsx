"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";

const TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX = 8 * 1024 * 1024;
/** Vercel serverless request bodies cap at ~4.5 MB: compress larger images client-side before upload. */
const DIRECT_LIMIT = 4 * 1024 * 1024;

async function compress(file: File): Promise<File> {
  if (file.size <= DIRECT_LIMIT || file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  for (const q of [0.85, 0.75, 0.6]) {
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, "image/webp", q));
    if (blob && blob.size <= DIRECT_LIMIT) return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
  }
  throw new Error("Image is too large even after compression.");
}

export function LocalImageField({ value, onChange, folder = "misc", label }: {
  value?: string; onChange: (url: string) => void; folder?: "products" | "gallery" | "pages" | "misc"; label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function upload(file?: File) {
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error("Use PNG, JPEG, WEBP or GIF.");
    if (file.size > MAX) return toast.error("Max file size is 8 MB.");
    setBusy(true);
    try {
      const f = await compress(file);
      const fd = new FormData(); fd.append("file", f); fd.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.success) throw new Error(j.error || "Upload failed");
      onChange(j.url); toast.success("Image uploaded");
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  }

  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]); }}
        className={`relative flex min-h-36 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed transition-colors ${drag ? "border-glow bg-glow/5" : "border-line bg-off"}`}>
        {value && !value.startsWith("/uploads/") ? (
          <>
            <Image src={value} alt="Uploaded preview" fill sizes="400px" className="object-contain p-2" />
            <div className="absolute bottom-2 right-2 flex gap-1.5">
              <button type="button" onClick={() => input.current?.click()} className="flex h-8 items-center gap-1 rounded bg-ink/85 px-2 text-xs text-white"><RefreshCw className="h-3.5 w-3.5" />Replace</button>
              <button type="button" onClick={() => onChange("")} className="flex h-8 items-center gap-1 rounded bg-red-600/90 px-2 text-xs text-white"><Trash2 className="h-3.5 w-3.5" />Remove</button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex flex-col items-center gap-1 p-6 text-sm text-muted">
            <ImagePlus className="h-7 w-7 text-glow" /><span>Click or drop an image</span><span className="text-xs">PNG, JPEG, WEBP, GIF · max 8 MB</span>
          </button>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/80"><Loader2 className="h-7 w-7 animate-spin text-glow" /></div>}
        <input ref={input} type="file" accept={TYPES.join(",")} className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
      </div>
    </div>
  );
}
