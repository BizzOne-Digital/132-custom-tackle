"use client";
import { toast } from "sonner";
export async function api<T = Record<string, unknown>>(url: string, method = "GET", body?: unknown): Promise<T | null> {
  const res = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 401) { window.location.href = "/admin/login"; return null; }
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.success) { toast.error(j.error || "Request failed"); return null; }
  return j as T;
}
export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-4xl font-extrabold uppercase">{title}</h1><div className="flex gap-2">{children}</div></div>;
}
