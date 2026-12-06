"use client";
import { useState } from "react";
import Image from "next/image";
import { Loader2, Lock } from "lucide-react";
import { LOGO_URL } from "@/config/site";

export default function AdminLogin() {
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-4">
      <form className="w-full max-w-sm rounded-xl bg-white p-8 shadow-2xl" onSubmit={async (e) => {
        e.preventDefault(); setLoading(true); setErr("");
        const f = Object.fromEntries(new FormData(e.currentTarget).entries());
        const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
        const j = await r.json().catch(() => ({}));
        if (j.success) window.location.href = "/admin"; else { setErr(j.error || "Login failed"); setLoading(false); }
      }}>
        <div className="mx-auto w-fit rounded bg-ink p-3"><Image src={LOGO_URL} alt="132 Custom Tackle" width={140} height={70} className="h-12 w-auto" /></div>
        <h1 className="h-display mt-5 text-center text-3xl">Admin Sign In</h1>
        <div className="mt-6 space-y-3">
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="input" /></div>
          <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
          <button disabled={loading} className="btn-primary w-full">{loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}Sign In</button>
        </div>
      </form>
    </main>
  );
}
