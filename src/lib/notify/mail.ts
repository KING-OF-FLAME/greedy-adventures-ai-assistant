import nodemailer from "nodemailer";
import { getSetting } from "@/lib/bookings/repo";
import { open } from "@/lib/secret/box";
import type { Booking } from "@/lib/bookings/schema";
import { getExperience, getPackage } from "@/lib/data";
import { formatDate, formatTotal } from "@/lib/format";

// Lead emails over plain SMTP (any provider: Gmail with an app password,
// Zoho, Outlook, the company's own mail server). The mail server is set in
// /admin (stored in the settings table, password encrypted) or, as a fallback,
// in the SMTP_* env vars. The address that receives them is also set in /admin.
// Sending never throws: a lead is already saved when this runs, and a mail
// problem must not break the chat. Email clients ignore stylesheets, so the
// colours below are inline copies of the tokens in src/app/globals.css.

type Smtp = { host: string; port: number; user?: string; pass?: string; from: string };

/** The SMTP settings saved in /admin, as stored (password still sealed). */
export type StoredSmtp = { host: string; port: number; user?: string; passSealed?: string; from?: string };

export async function storedSmtp(): Promise<StoredSmtp | null> {
  try {
    const raw = await getSetting("smtp");
    return raw ? (JSON.parse(raw) as StoredSmtp) : null;
  } catch (e) {
    console.error("smtp settings read failed", e);
    return null;
  }
}

function envSmtp(): Smtp | null {
  const host = process.env.SMTP_HOST;
  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  if (!host || !from) return null;
  return {
    host,
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || undefined,
    pass: process.env.SMTP_PASS || undefined,
    from,
  };
}

/** Settings from /admin first, then the env vars. */
export async function smtpSettings(): Promise<(Smtp & { source: "admin" | "env" }) | null> {
  const s = await storedSmtp();
  const from = s?.from || s?.user;
  if (s?.host && from) {
    return { host: s.host, port: s.port || 587, user: s.user, pass: s.passSealed ? (open(s.passSealed) ?? undefined) : undefined, from, source: "admin" };
  }
  const env = envSmtp();
  return env ? { ...env, source: "env" } : null;
}

export type Lead = {
  subject: string;
  /** Label and value pairs shown in the email, in order. */
  fields: [string, string][];
};

function siteUrl() {
  const explicit = process.env.SITE_URL?.replace(/\/$/, "");
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function render(lead: Lead) {
  const admin = `${siteUrl()}/admin`;
  const text = [
    lead.subject,
    "",
    ...lead.fields.map(([k, v]) => `${k}: ${v}`),
    "",
    `All requests: ${admin}`,
  ].join("\n");
  const rows = lead.fields
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b;white-space:nowrap">${esc(k)}</td><td style="padding:6px 0;color:#111111">${esc(v)}</td></tr>`,
    )
    .join("");
  const html = `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Inter,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5">
<div style="max-width:560px;margin:0 auto;padding:28px 24px">
<p style="margin:0;font-size:12px;letter-spacing:2px;color:#6b6b6b;text-transform:uppercase">Greedy Adventures</p>
<h1 style="margin:4px 0 18px;font-size:22px;color:#111111">${esc(lead.subject)}</h1>
<table style="border-collapse:collapse;border-top:1px solid #e7e7e7;width:100%">${rows}</table>
<p style="margin:24px 0 0"><a href="${esc(admin)}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:11px 20px;border-radius:999px">Open requests</a></p>
<p style="margin:20px 0 0;font-size:12px;color:#8a8a8a">Sent by the booking assistant. Full details are in the admin page.</p>
</div></body></html>`;
  return { text, html };
}

/** Emails the address set in /admin. Returns what happened, for logs and the admin test button. */
export async function sendLeadEmail(lead: Lead, to?: string): Promise<"sent" | "skipped" | "failed"> {
  const cfg = await smtpSettings();
  if (!cfg) {
    console.info(`lead email skipped (SMTP not configured): ${lead.subject}`);
    return "skipped";
  }
  try {
    const address = to ?? (await getSetting("notify_email"));
    if (!address) {
      console.info(`lead email skipped (no notification address set in /admin): ${lead.subject}`);
      return "skipped";
    }
    const transport = nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.port === 465,
      auth: cfg.user ? { user: cfg.user, pass: cfg.pass ?? "" } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
    const { text, html } = render(lead);
    await transport.sendMail({ from: cfg.from, to: address, subject: lead.subject, text, html });
    return "sent";
  } catch (e) {
    console.error("lead email failed", e);
    return "failed";
  }
}

// The two kinds of lead, as the team reads them in the email.

export function bookingLead(b: Booking): Lead {
  const experience = getExperience(b.experienceId);
  const pkg = getPackage(b.experienceId, b.packageId);
  return {
    subject: `New booking lead: ${experience?.name ?? b.experienceId}`,
    fields: [
      ["Reference", `GA-${b.id.slice(0, 8).toUpperCase()}`],
      ["Jump", `${experience?.name ?? b.experienceId}, ${pkg?.name ?? b.packageId}`],
      ["Date", formatDate(b.date)],
      ["People", String(b.people)],
      ["Total", pkg ? formatTotal(pkg.price, b.people) : ""],
      ["Name", b.name],
      ["WhatsApp", b.whatsapp],
    ],
  };
}

export function callbackLead(c: { phone: string; topic: string }): Lead {
  return {
    subject: "New call-back request",
    fields: [
      ["Phone", c.phone],
      ["Asked about", c.topic],
    ],
  };
}
