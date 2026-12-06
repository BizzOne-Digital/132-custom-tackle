"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Search } from "lucide-react";

type F = { id: string; category: string; question: string; answer: string };
export function FaqList({ faqs }: { faqs: F[] }) {
  const [q, setQ] = useState(""); const [open, setOpen] = useState<string | null>(null); const [cat, setCat] = useState("");
  const cats = [...new Set(faqs.map((f) => f.category))];
  const res = faqs.filter((f) => (!cat || f.category === cat) && (f.question + f.answer).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="relative"><Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" /><label htmlFor="faq-q" className="sr-only">Search FAQs</label><input id="faq-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search questions…" className="input h-12 pl-10" /></div>
      <div className="mt-4 flex flex-wrap gap-2">
        {["", ...cats].map((c) => <button key={c || "all"} onClick={() => setCat(c)} className={`chip border px-3 py-1.5 text-sm ${cat === c ? "border-glow bg-glow text-white" : "border-line hover:border-glow"}`}>{c || "All"}</button>)}
      </div>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line">
        {res.map((f) => (
          <li key={f.id}>
            <h3><button onClick={() => setOpen(open === f.id ? null : f.id)} aria-expanded={open === f.id} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold hover:text-deep">
              {f.question}<ChevronDown className={`h-5 w-5 shrink-0 text-glow transition-transform ${open === f.id ? "rotate-180" : ""}`} />
            </button></h3>
            <AnimatePresence initial={false}>
              {open === f.id && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="whitespace-pre-line px-5 pb-5 text-zinc-600">{f.answer}</p></motion.div>}
            </AnimatePresence>
          </li>
        ))}
        {!res.length && <li className="p-8 text-center text-muted">No questions found.</li>}
      </ul>
    </div>
  );
}
