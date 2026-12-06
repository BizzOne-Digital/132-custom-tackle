"use client";
import { useRef, useState } from "react";
import { toast } from "sonner";

/** Posts JSON to a form API with honeypot + timing fields; surfaces field errors. */
export function useFormSubmit(endpoint: string) {
  const startedAt = useRef(Date.now());
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function submit(data: Record<string, unknown>) {
    setLoading(true); setErrors({});
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, startedAt: startedAt.current }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        if (json.issues) setErrors(json.issues);
        toast.error(json.error || "Something went wrong.");
        return false;
      }
      setDone(json.message); toast.success(json.message);
      return true;
    } catch { toast.error("Network error. Please try again."); return false; }
    finally { setLoading(false); }
  }
  return { submit, loading, done, errors, setDone };
}

export async function uploadReference(file: File): Promise<string | null> {
  const fd = new FormData(); fd.append("file", file);
  const res = await fetch("/api/public-upload", { method: "POST", body: fd });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.success) { toast.error(j.error || "Upload failed"); return null; }
  return j.ref as string;
}
