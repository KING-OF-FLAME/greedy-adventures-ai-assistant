import { timingSafeEqual } from "node:crypto";
import { supabase } from "@/lib/bookings/repo";

// Daily keep-alive for the free Supabase plan, which pauses a project after a
// week without activity. Vercel Cron calls this once a day (vercel.json) with
// "Authorization: Bearer $CRON_SECRET". Each run writes one tiny row and
// deletes rows older than 3 days, so the table never holds more than a few.

const KEEP_DAYS = 3;

function authorized(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Not allowed." }, { status: 401 });
  const sb = supabase();
  if (!sb) return Response.json({ error: "Supabase is not configured." }, { status: 503 });
  const headers = { apikey: sb.key, "Content-Type": "application/json", Prefer: "return=representation" };
  try {
    const ins = await fetch(`${sb.url}/rest/v1/keepalive_log`, {
      method: "POST",
      headers,
      body: JSON.stringify({ note: "daily keep-alive" }),
      cache: "no-store",
    });
    if (!ins.ok) throw new Error(`insert ${ins.status} ${await ins.text()}`);
    const [row] = (await ins.json()) as { id: number; created_at: string }[];
    const cutoff = new Date(Date.now() - KEEP_DAYS * 864e5).toISOString();
    const del = await fetch(`${sb.url}/rest/v1/keepalive_log?created_at=lt.${encodeURIComponent(cutoff)}&select=id`, {
      method: "DELETE",
      headers,
      cache: "no-store",
    });
    if (!del.ok) throw new Error(`delete ${del.status} ${await del.text()}`);
    const deleted = ((await del.json()) as { id: number }[]).length;
    return Response.json({ inserted: row, deleted, keepDays: KEEP_DAYS });
  } catch (e) {
    console.error("keep-alive failed", e);
    return Response.json({ error: "Keep-alive failed." }, { status: 500 });
  }
}
