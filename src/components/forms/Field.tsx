export function Field({ label, name, errors, required, children, hint }: { label: string; name: string; errors?: Record<string, string[]>; required?: boolean; children: React.ReactNode; hint?: string }) {
  const err = errors?.[name]?.[0];
  return (
    <div>
      <label htmlFor={name} className="label">{label}{required && <span className="text-deep"> *</span>}</label>
      {children}
      {hint && !err && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {err && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{err}</p>}
    </div>
  );
}
/** Hidden honeypot field — bots fill it, humans don't. */
export function Honeypot() {
  return <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website_hp" tabIndex={-1} autoComplete="off" /></label></div>;
}
export function formToObject(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
}
