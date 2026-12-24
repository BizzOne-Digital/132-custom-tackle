"use client";
import { useState } from "react";
import { CheckCircle2, ImagePlus, Loader2, X } from "lucide-react";
import { useFormSubmit, uploadReference } from "@/hooks/useFormSubmit";
import { Field, Honeypot, formToObject } from "./Field";

function Success({ msg, onReset }: { msg: string; onReset: () => void }) {
  return (
    <div className="rounded-xl border border-glow/40 bg-glow/5 p-8 text-center" role="status">
      <CheckCircle2 className="mx-auto h-12 w-12 text-glow" />
      <p className="h-display mt-3 text-3xl">Submitted</p>
      <p className="mt-2 text-zinc-600">{msg}</p>
      <button onClick={onReset} className="btn-ghost mt-5">Send another</button>
    </div>
  );
}
const clean = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== ""));

export function ContactForm() {
  const { submit, loading, done, errors, setDone } = useFormSubmit("/api/forms/contact");
  if (done) return <Success msg={done} onReset={() => setDone(null)} />;
  return (
    <form noValidate className="relative grid gap-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await submit(clean(formToObject(f)))) f.reset(); }}>
      <Honeypot />
      <Field label="Name" name="name" errors={errors} required><input id="name" name="name" required className="input" autoComplete="name" /></Field>
      <Field label="Email" name="email" errors={errors} required><input id="email" name="email" type="email" required className="input" autoComplete="email" /></Field>
      <Field label="Phone (optional)" name="phone" errors={errors}><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" /></Field>
      <Field label="Inquiry type" name="inquiryType" errors={errors} required>
        <select id="inquiryType" name="inquiryType" className="input" defaultValue="General Inquiry">
          {["General Inquiry", "Product Question", "Existing Order", "Custom Colors", "Wholesale", "Bait & Hook Fit Index"].map((o) => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <div className="sm:col-span-2"><Field label="Subject" name="subject" errors={errors} required><input id="subject" name="subject" required className="input" /></Field></div>
      <div className="sm:col-span-2"><Field label="Message" name="message" errors={errors} required><textarea id="message" name="message" required rows={5} className="textarea" /></Field></div>
      <button disabled={loading} className="btn-primary sm:col-span-2">{loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}Send Message</button>
    </form>
  );
}

export function WholesaleForm() {
  const { submit, loading, done, errors, setDone } = useFormSubmit("/api/forms/wholesale");
  if (done) return <Success msg={done} onReset={() => setDone(null)} />;
  return (
    <form noValidate className="relative grid gap-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await submit(clean(formToObject(f)))) f.reset(); }}>
      <Honeypot />
      <Field label="Business name" name="businessName" errors={errors} required><input id="businessName" name="businessName" className="input" autoComplete="organization" /></Field>
      <Field label="Contact person" name="contactName" errors={errors} required><input id="contactName" name="contactName" className="input" autoComplete="name" /></Field>
      <Field label="Email" name="email" errors={errors} required><input id="email" name="email" type="email" className="input" autoComplete="email" /></Field>
      <Field label="Phone" name="phone" errors={errors} required><input id="phone" name="phone" type="tel" className="input" autoComplete="tel" /></Field>
      <Field label="Business website" name="website" errors={errors}><input id="website" name="website" className="input" placeholder="https://" /></Field>
      <Field label="Business location" name="location" errors={errors} required><input id="location" name="location" className="input" placeholder="City, State" /></Field>
      <Field label="Business type" name="businessType" errors={errors} required>
        <select id="businessType" name="businessType" className="input" defaultValue=""><option value="" disabled>Select…</option>{["Tackle Shop", "Bait Maker", "Online Retailer", "Guide / Charter", "Distributor", "Other"].map((o) => <option key={o}>{o}</option>)}</select>
      </Field>
      <Field label="Estimated order volume" name="estimatedVolume" errors={errors}><input id="estimatedVolume" name="estimatedVolume" className="input" placeholder="e.g. 50 packs / month" /></Field>
      <div className="sm:col-span-2"><Field label="Interested products" name="interestedProducts" errors={errors}><input id="interestedProducts" name="interestedProducts" className="input" placeholder="Swing jigs, swim jigs, collab packs…" /></Field></div>
      <div className="sm:col-span-2"><Field label="Additional information" name="message" errors={errors}><textarea id="message" name="message" rows={4} className="textarea" /></Field></div>
      <button disabled={loading} className="btn-primary sm:col-span-2">{loading && <Loader2 className="h-5 w-5 animate-spin" />}Submit Inquiry</button>
    </form>
  );
}

function PhotoUpload({ value, onChange, label = "Reference photo (optional)" }: { value: string; onChange: (v: string) => void; label?: string }) {
  const [busy, setBusy] = useState(false); const [preview, setPreview] = useState<string | null>(null);
  return (
    <div>
      <span className="label">{label}</span>
      {value ? (
        <div className="flex items-center gap-3 rounded-md border border-line p-2">
          {preview && <img src={preview} alt="Selected reference" className="h-14 w-14 rounded object-cover" />}
          <span className="flex-1 text-sm text-emerald-700">Photo attached</span>
          <button type="button" onClick={() => { onChange(""); setPreview(null); }} aria-label="Remove photo" className="p-2"><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <label className="flex h-20 cursor-pointer items-center justify-center gap-2 rounded-md border-2 border-dashed border-line text-sm text-muted hover:border-glow">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />} {busy ? "Uploading…" : "PNG, JPEG or WEBP up to 5 MB"}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            if (f.size > 5 * 1024 * 1024) return alert("File must be under 5 MB");
            setBusy(true); const ref = await uploadReference(f); setBusy(false);
            if (ref) { onChange(ref); setPreview(URL.createObjectURL(f)); }
          }} />
        </label>
      )}
    </div>
  );
}

export function CustomColorForm() {
  const { submit, loading, done, errors, setDone } = useFormSubmit("/api/forms/custom-color");
  const [photo, setPhoto] = useState("");
  if (done) return <Success msg={done} onReset={() => { setDone(null); setPhoto(""); }} />;
  return (
    <form noValidate className="relative grid gap-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await submit(clean({ ...formToObject(f), referenceImage: photo }))) { f.reset(); setPhoto(""); } }}>
      <Honeypot />
      <Field label="Full name" name="name" errors={errors} required><input id="name" name="name" className="input" /></Field>
      <Field label="Email" name="email" errors={errors} required><input id="email" name="email" type="email" className="input" /></Field>
      <Field label="Phone (optional)" name="phone" errors={errors}><input id="phone" name="phone" type="tel" className="input" /></Field>
      <Field label="Jig type" name="jigType" errors={errors} required>
        <select id="jigType" name="jigType" className="input" defaultValue=""><option value="" disabled>Select…</option><option>Football Swing Jig</option><option>Weedless Football Swim Jig</option><option>Not sure</option></select>
      </Field>
      <Field label="Desired weight" name="weight" errors={errors}><input id="weight" name="weight" className="input" placeholder="e.g. 3/8 oz" /></Field>
      <Field label="Hook preference" name="hookPreference" errors={errors}><input id="hookPreference" name="hookPreference" className="input" placeholder="e.g. BKK Strong 3X, 3/0" /></Field>
      <Field label="Desired color" name="desiredColor" errors={errors} required><input id="desiredColor" name="desiredColor" className="input" placeholder="Describe the finish or color match" /></Field>
      <Field label="Quantity" name="quantity" errors={errors} required><input id="quantity" name="quantity" className="input" placeholder="e.g. 10 packs" /></Field>
      <div className="sm:col-span-2"><PhotoUpload value={photo} onChange={setPhoto} /></div>
      <div className="sm:col-span-2"><Field label="Additional instructions" name="instructions" errors={errors}><textarea id="instructions" name="instructions" rows={4} className="textarea" /></Field></div>
      <p className="text-xs text-muted sm:col-span-2">Specialty colors are quote-only. We&apos;ll review your request and follow up with options and pricing.</p>
      <button disabled={loading} className="btn-primary sm:col-span-2">{loading && <Loader2 className="h-5 w-5 animate-spin" />}Request a Quote</button>
    </form>
  );
}

export function FitSubmitForm() {
  const { submit, loading, done, errors, setDone } = useFormSubmit("/api/forms/fit-submission");
  const [photo, setPhoto] = useState("");
  if (done) return <Success msg={done} onReset={() => { setDone(null); setPhoto(""); }} />;
  return (
    <form noValidate className="relative grid gap-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; if (await submit(clean({ ...formToObject(f), image: photo }))) { f.reset(); setPhoto(""); } }}>
      <Honeypot />
      <Field label="Your name" name="name" errors={errors} required><input id="fs-name" name="name" className="input" /></Field>
      <Field label="Email" name="email" errors={errors} required hint="Never published"><input id="fs-email" name="email" type="email" className="input" /></Field>
      <Field label="Bait maker" name="baitMaker" errors={errors} required><input name="baitMaker" className="input" /></Field>
      <Field label="Bait model" name="baitModel" errors={errors} required><input name="baitModel" className="input" /></Field>
      <Field label="Bait length" name="baitLength" errors={errors} required><input name="baitLength" className="input" placeholder='e.g. 4.5"' /></Field>
      <Field label="Best-fitting hook brand" name="hookBrand" errors={errors} required><input name="hookBrand" className="input" placeholder="e.g. BKK" /></Field>
      <Field label="Best-fitting hook model" name="hookModel" errors={errors} required><input name="hookModel" className="input" placeholder="e.g. Strong 3X" /></Field>
      <Field label="Best-fitting hook size" name="hookSize" errors={errors} required><input name="hookSize" className="input" placeholder="e.g. 3/0" /></Field>
      <div className="sm:col-span-2"><PhotoUpload value={photo} onChange={setPhoto} /></div>
      <div className="sm:col-span-2"><Field label="Fit notes" name="notes" errors={errors}><textarea name="notes" rows={3} className="textarea" placeholder="How does it rig? Hook point exit, keeper fit, action…" /></Field></div>
      <p className="text-xs text-muted sm:col-span-2">All submissions are reviewed before publishing.</p>
      <button disabled={loading} className="btn-primary sm:col-span-2">{loading && <Loader2 className="h-5 w-5 animate-spin" />}Submit a Fit</button>
    </form>
  );
}

export function CatchSubmitForm() {
  const { submit, loading, done, errors, setDone } = useFormSubmit("/api/forms/catch");
  const [photo, setPhoto] = useState("");
  if (done) return <Success msg={done} onReset={() => { setDone(null); setPhoto(""); }} />;
  return (
    <form noValidate className="relative grid gap-4 sm:grid-cols-2" onSubmit={async (e) => {
      e.preventDefault(); const f = e.currentTarget; const o = formToObject(f);
      if (await submit({ ...clean(o), image: photo, consent: o.consent === "on" })) { f.reset(); setPhoto(""); }
    }}>
      <Honeypot />
      <div className="sm:col-span-2"><PhotoUpload value={photo} onChange={setPhoto} label="Your catch photo *" />{errors.image && <p className="mt-1 text-sm text-red-600">{errors.image[0]}</p>}</div>
      <Field label="Your name" name="name" errors={errors} required><input id="cs-name" name="name" className="input" autoComplete="name" /></Field>
      <Field label="Email" name="email" errors={errors} required hint="Never published"><input id="cs-email" name="email" type="email" className="input" autoComplete="email" /></Field>
      <Field label="Instagram handle (optional)" name="instagram" errors={errors}><input id="cs-ig" name="instagram" className="input" placeholder="@yourhandle" /></Field>
      <Field label="Species (optional)" name="species" errors={errors}><input id="cs-species" name="species" className="input" placeholder="e.g. Calico bass" /></Field>
      <div className="sm:col-span-2"><Field label="Where was it caught? (optional)" name="location" errors={errors}><input id="cs-loc" name="location" className="input" placeholder="e.g. LA Harbor" /></Field></div>
      <div className="sm:col-span-2"><Field label="Caption (optional)" name="caption" errors={errors}><textarea id="cs-cap" name="caption" rows={3} className="textarea" placeholder="Jig, weight, color, how you caught it…" /></Field></div>
      <label className="flex items-start gap-2 text-sm text-zinc-700 sm:col-span-2">
        <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 accent-glow" />
        <span>This is my photo, and 132 Custom Tackle may show it in the website gallery.{errors.consent && <span className="block text-red-600">{errors.consent[0]}</span>}</span>
      </label>
      <p className="text-xs text-muted sm:col-span-2">Every photo is reviewed before it appears in the gallery.</p>
      <button disabled={loading} className="btn-primary sm:col-span-2">{loading && <Loader2 className="h-5 w-5 animate-spin" />}Submit Your Catch</button>
    </form>
  );
}
