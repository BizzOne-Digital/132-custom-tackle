import "server-only";
import nodemailer from "nodemailer";

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.FROM_EMAIL);
}

/** Returns "sent" | "unavailable" | "failed". Never reports success unless SMTP accepted it. */
export async function sendEmail(to: string | undefined, subject: string, html: string): Promise<"sent" | "unavailable" | "failed"> {
  if (!emailConfigured() || !to) return "unavailable";
  try {
    const t = nodemailer.createTransport({
      host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await t.sendMail({ from: process.env.FROM_EMAIL, to, subject, html });
    return "sent";
  } catch (e) {
    console.error("email failed", e);
    return "failed";
  }
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#f7f7f7;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;background:#fff">
    <div style="background:#080808;padding:24px;border-bottom:4px solid #A855F7">
      <div style="color:#fff;font-size:22px;font-weight:800;letter-spacing:1px">132 CUSTOM TACKLE</div>
      <div style="color:#A855F7;font-size:12px;letter-spacing:2px">BUILT LOCAL. FISHED EVERYWHERE.</div>
    </div>
    <div style="padding:28px;color:#111"><h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>${body}</div>
    <div style="padding:16px 28px;background:#111;color:#a1a1aa;font-size:12px">Wilmington, California</div>
  </div></body></html>`;
}

export function kvTable(rows: [string, unknown][]) {
  return `<table style="width:100%;border-collapse:collapse;font-size:14px">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 0;color:#71717a;width:40%">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`)
    .join("")}</table>`;
}

export async function notifyAdmin(subject: string, rows: [string, unknown][]) {
  return sendEmail(process.env.ADMIN_NOTIFICATION_EMAIL, subject, layout(subject, kvTable(rows)));
}
export { esc };
