import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { storedPasswordHash, verifyHash } from "@/lib/settings/runtime";

// The admin page is locked with one shared password. It can be changed in
// /admin > Settings (stored as a scrypt hash); when none is saved there,
// ADMIN_PASSWORD from the environment is used, which is also the way back in.
// After login the browser keeps an HMAC tied to the active password (never the
// password itself) in an httpOnly cookie, so changing the password logs
// everyone else out.

export const ADMIN_COOKIE = "ga_admin";
export const SESSION_HOURS = 8;

function envPassword() {
  const p = process.env.ADMIN_PASSWORD;
  return p && p.length >= 8 ? p : null;
}

/** The secret the session cookie is derived from: the saved hash, else the env password. Null: admin is closed. */
async function credential(): Promise<{ kind: "admin"; hash: string } | { kind: "env"; password: string } | null> {
  const hash = await storedPasswordHash();
  if (hash) return { kind: "admin", hash };
  const p = envPassword();
  return p ? { kind: "env", password: p } : null;
}

/** False when no password is saved and ADMIN_PASSWORD is missing or shorter than 8 characters. */
export const adminEnabled = async () => (await credential()) !== null;

/** Where the active password comes from. */
export const passwordSource = async () => (await credential())?.kind ?? null;

function token(secret: string) {
  return createHmac("sha256", secret).update("greedy-adventures-admin-v1").digest("hex");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function checkPassword(attempt: string) {
  const c = await credential();
  if (!c) return false;
  if (c.kind === "admin") return verifyHash(attempt, c.hash);
  return same(token(attempt), token(c.password));
}

export async function sessionValue() {
  const c = await credential();
  if (!c) return null;
  return token(c.kind === "admin" ? `hash:${c.hash}` : c.password);
}

export async function isAdmin() {
  const expected = await sessionValue();
  const got = (await cookies()).get(ADMIN_COOKIE)?.value;
  return expected !== null && got !== undefined && same(got, expected);
}
