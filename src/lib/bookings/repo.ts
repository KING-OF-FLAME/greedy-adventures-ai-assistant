import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Booking, BookingInput } from "./schema";

// Bookings are stored in Supabase Postgres through its REST API (PostgREST),
// using the server-only secret key. No database client library is needed and
// it works on Vercel's serverless functions. Without Supabase settings, local
// development falls back to a JSON file so the flow can be tried offline.

type Row = {
  id: string;
  experience_id: string;
  package_id: string;
  date: string;
  people: number;
  name: string;
  whatsapp: string;
  status: "requested";
  created_at: string;
};

const toBooking = (r: Row): Booking => ({
  id: r.id,
  experienceId: r.experience_id,
  packageId: r.package_id,
  date: r.date,
  people: r.people,
  name: r.name,
  whatsapp: r.whatsapp,
  status: r.status,
  createdAt: r.created_at,
});

export class StorageNotConfigured extends Error {}

function supabase() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
}

export async function saveBooking(input: BookingInput): Promise<Booking> {
  const row = {
    experience_id: input.experienceId,
    package_id: input.packageId,
    date: input.date,
    people: input.people,
    name: input.name,
    whatsapp: input.whatsapp,
    status: "requested" as const,
  };

  const sb = supabase();
  if (sb) {
    const res = await fetch(`${sb.url}/rest/v1/bookings`, {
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
    if (!res.ok) throw new Error(`Supabase insert failed: ${res.status} ${await res.text()}`);
    const [saved] = (await res.json()) as Row[];
    return toBooking(saved);
  }

  if (process.env.NODE_ENV === "production" && !process.env.BOOKINGS_FILE) {
    throw new StorageNotConfigured("Set SUPABASE_URL and SUPABASE_SECRET_KEY to store bookings.");
  }
  return saveToFile({ ...row, id: randomUUID(), created_at: new Date().toISOString() });
}

// Local file store: development only.
const file = () => process.env.BOOKINGS_FILE ?? path.join(tmpdir(), "greedy-adventures-bookings.json");

async function saveToFile(row: Row): Promise<Booking> {
  const rows = await readFileRows();
  rows.push(row);
  await mkdir(/* turbopackIgnore: true */ path.dirname(file()), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ file(), JSON.stringify(rows, null, 2));
  return toBooking(row);
}

async function readFileRows(): Promise<Row[]> {
  try {
    return JSON.parse(await readFile(/* turbopackIgnore: true */ file(), "utf8")) as Row[];
  } catch {
    return [];
  }
}
