import { getExperience, getPackage } from "@/lib/data";
import { formatTotal } from "@/lib/format";
import { displayPrice } from "@/lib/knowledge/catalog";
import type { Price } from "@/lib/data";
import type { StoredBooking, StoredCallback } from "@/lib/bookings/repo";

// Rows as the team reads them, shared by the admin tables and the CSV export.

export const reference = (id: string) => `GA-${id.slice(0, 8).toUpperCase()}`;

export function bookingView(b: StoredBooking) {
  const experience = getExperience(b.experience_id);
  const pkg = getPackage(b.experience_id, b.package_id);
  // The price saved with the booking wins, so later edits or a deleted package
  // do not change what the customer confirmed.
  const price: Price | undefined =
    b.price_amount != null && b.currency
      ? { amount: Number(b.price_amount), currency: b.currency as Price["currency"], display: displayPrice(Number(b.price_amount), b.currency), per: "person" }
      : pkg?.price;
  return {
    received: b.created_at,
    reference: reference(b.id),
    experience: experience?.name ?? b.experience_id,
    package: b.package_name ?? pkg?.name ?? b.package_id,
    date: b.date,
    people: b.people,
    total: price ? formatTotal(price, b.people) : "",
    name: b.name,
    whatsapp: b.whatsapp,
    status: b.status,
  };
}

export function callbackView(c: StoredCallback) {
  return { received: c.created_at, phone: c.phone, topic: c.topic };
}

/** "2026-12-06T12:47:23Z" -> "6 Dec 2026, 18:17" in India time, where the team works. */
export function formatReceived(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export function toCsv(rows: Record<string, string | number>[]) {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0]);
  const cell = (v: string | number) => {
    let s = String(v);
    // Stop spreadsheet apps from running a cell as a formula. A phone number
    // such as "+91 98765 43210" is left as it is.
    const phone = /^\+?[\d\s()-]+$/.test(s);
    if (!phone && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n") + "\r\n";
}
