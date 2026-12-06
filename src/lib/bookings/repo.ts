import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { getPackage } from "@/lib/data";
import type { Booking, BookingInput, CallbackInput } from "./schema";

// Rows are stored in Supabase Postgres through its REST API (PostgREST), using
// the server-only secret key. No database client library is needed and it
// works on Vercel's serverless functions. Without Supabase settings, local
// development falls back to a JSON file so the flow can be tried offline.

export type Table =
  | "bookings"
  | "callback_requests"
  | "settings"
  | "feedback"
  | "faqs"
  | "catalog_packages"
  | "documents"
  | "doc_chunks";

type BookingRow = {
  id: string;
  experience_id: string;
  package_id: string;
  date: string;
  people: number;
  name: string;
  whatsapp: string;
  status: "requested";
  created_at: string;
  // Package name and price at the moment Confirm was pressed (null on rows
  // saved before these columns existed).
  package_name?: string | null;
  price_amount?: number | null;
  currency?: string | null;
};

export class StorageNotConfigured extends Error {}

export function supabase() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
}

export async function insert<R extends { id: string; created_at: string }>(table: Table, row: Omit<R, "id" | "created_at">): Promise<R> {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        // Supabase secret keys (sb_secret_...) go in the apikey header only.
        apikey: sb.key,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify(row),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase insert into ${table} failed: ${res.status} ${await res.text()}`);
    const [saved] = (await res.json()) as R[];
    return saved;
  }

  if (process.env.NODE_ENV === "production" && !process.env.BOOKINGS_FILE) {
    throw new StorageNotConfigured("Set SUPABASE_URL and SUPABASE_SECRET_KEY to store requests.");
  }
  return insertIntoFile<R>(table, { ...row, id: randomUUID(), created_at: new Date().toISOString() } as R);
}

/** Inserts many rows in one request (document chunks). Returns nothing. */
export async function insertMany(table: Table, rows: Record<string, unknown>[]): Promise<void> {
  if (rows.length === 0) return;
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/${table}`, {
      method: "POST",
      headers: { apikey: sb.key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(rows),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase insert into ${table} failed: ${res.status} ${await res.text()}`);
    return;
  }
  if (process.env.NODE_ENV === "production" && !process.env.BOOKINGS_FILE) {
    throw new StorageNotConfigured("Set SUPABASE_URL and SUPABASE_SECRET_KEY to store data.");
  }
  const all = await readAll();
  const list = (all[table] ??= []);
  for (const r of rows) list.push({ id: randomUUID(), created_at: new Date().toISOString(), ...r });
  await mkdir(/* turbopackIgnore: true */ path.dirname(file()), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(all, null, 2));
}

export async function saveBooking(input: BookingInput): Promise<Booking> {
  const pkg = getPackage(input.experienceId, input.packageId);
  const r = await insert<BookingRow>("bookings", {
    experience_id: input.experienceId,
    package_id: input.packageId,
    package_name: pkg?.name ?? null,
    price_amount: pkg?.price.amount ?? null,
    currency: pkg?.price.currency ?? null,
    date: input.date,
    people: input.people,
    name: input.name,
    whatsapp: input.whatsapp,
    status: "requested",
  });
  return {
    id: r.id,
    experienceId: r.experience_id,
    packageId: r.package_id,
    date: r.date,
    people: r.people,
    name: r.name,
    whatsapp: r.whatsapp,
    status: r.status,
    createdAt: r.created_at,
  };
}

export async function saveCallback(input: CallbackInput) {
  const r = await insert<{ id: string; phone: string; topic: string; created_at: string }>("callback_requests", input);
  return { id: r.id, phone: r.phone, createdAt: r.created_at };
}

// Local file store: development only. One JSON file, one key per table.
const file = () => process.env.BOOKINGS_FILE ?? path.join(tmpdir(), "greedy-adventures-bookings.json");

async function insertIntoFile<R>(table: Table, row: R): Promise<R> {
  const all = await readAll();
  (all[table] ??= []).push(row);
  await mkdir(/* turbopackIgnore: true */ path.dirname(file()), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(all, null, 2));
  return row;
}

async function readAll(): Promise<Partial<Record<Table, unknown[]>>> {
  try {
    const parsed = JSON.parse(await readFile(/* turbopackIgnore: true */ file(), "utf8"));
    return Array.isArray(parsed) ? {} : parsed;
  } catch {
    return {};
  }
}

export type StoredBooking = BookingRow;
export type StoredCallback = { id: string; phone: string; topic: string; created_at: string };

/** Newest rows first, for the admin page. Server only: uses the secret key. */
export async function listRows<T extends { created_at: string }>(table: Table, limit = 500): Promise<T[]> {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/${table}?select=*&order=created_at.desc&limit=${limit}`, {
      headers: { apikey: sb.key },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase read from ${table} failed: ${res.status} ${await res.text()}`);
    return (await res.json()) as T[];
  }
  if (process.env.NODE_ENV === "production" && !process.env.BOOKINGS_FILE) {
    throw new StorageNotConfigured("Set SUPABASE_URL and SUPABASE_SECRET_KEY to read requests.");
  }
  const rows = ((await readAll())[table] ?? []) as T[];
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, limit);
}

// Settings edited from /admin (one row per key).
export type SettingKey = "notify_email" | "smtp" | "ai" | "admin_password";

export async function getSetting(key: SettingKey): Promise<string | null> {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/settings?select=value&key=eq.${key}`, {
      headers: { apikey: sb.key },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase read from settings failed: ${res.status} ${await res.text()}`);
    const rows = (await res.json()) as { value: string }[];
    return rows[0]?.value ?? null;
  }
  const rows = ((await readAll()).settings ?? []) as { key: string; value: string }[];
  return rows.find((r) => r.key === key)?.value ?? null;
}

/** Saves a setting; an empty value removes it. */
export async function setSetting(key: SettingKey, value: string | null): Promise<void> {
  const sb = supabase();
  if (sb) {
    const res = value
      ? await fetch(`${sb.url}/rest/v1/settings?on_conflict=key`, {
          method: "POST",
          headers: {
            apikey: sb.key,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates,return=minimal",
          },
          body: JSON.stringify({ key, value, updated_at: new Date().toISOString() }),
          cache: "no-store",
        })
      : await fetch(`${sb.url}/rest/v1/settings?key=eq.${key}`, {
          method: "DELETE",
          headers: { apikey: sb.key },
          cache: "no-store",
        });
    if (!res.ok) throw new Error(`Supabase write to settings failed: ${res.status} ${await res.text()}`);
    return;
  }
  if (process.env.NODE_ENV === "production" && !process.env.BOOKINGS_FILE) {
    throw new StorageNotConfigured("Set SUPABASE_URL and SUPABASE_SECRET_KEY to save settings.");
  }
  const all = await readAll();
  const rows = ((all.settings ?? []) as { key: string; value: string }[]).filter((r) => r.key !== key);
  if (value) rows.push({ key, value });
  all.settings = rows;
  await mkdir(/* turbopackIgnore: true */ path.dirname(file()), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(all, null, 2));
}

// Generic edits by id, used by the admin tools (FAQs, feedback, packages).
export async function updateRow(table: Table, id: string, patch: Record<string, unknown>): Promise<void> {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { apikey: sb.key, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(patch),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase update of ${table} failed: ${res.status} ${await res.text()}`);
    return;
  }
  const all = await readAll();
  all[table] = ((all[table] ?? []) as { id: string }[]).map((r) => (r.id === id ? { ...r, ...patch } : r));
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(all, null, 2));
}

export async function deleteRow(table: Table, id: string): Promise<void> {
  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { apikey: sb.key },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Supabase delete from ${table} failed: ${res.status} ${await res.text()}`);
    return;
  }
  const all = await readAll();
  all[table] = ((all[table] ?? []) as { id: string }[]).filter((r) => r.id !== id);
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(all, null, 2));
}

/** All rows of a table in the local file store (development only). */
export async function fileRows<T>(table: Table): Promise<T[]> {
  return ((await readAll())[table] ?? []) as T[];
}

/** Removes every file-store row whose column equals value (Postgres does this with ON DELETE CASCADE). */
export async function fileDeleteWhere(table: Table, column: string, value: string): Promise<void> {
  const all = await readAll();
  all[table] = ((all[table] ?? []) as Record<string, unknown>[]).filter((r) => r[column] !== value);
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(all, null, 2));
}
