import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// The admin page is locked with one shared password from ADMIN_PASSWORD.
// After login the browser keeps an HMAC of that password (never the password
// itself) in an httpOnly cookie. Changing ADMIN_PASSWORD logs everyone out.

export const ADMIN_COOKIE = "ga_admin";
export const SESSION_HOURS = 8;

function password() {
  const p = process.env.ADMIN_PASSWORD;
  return p && p.length >= 8 ? p : null;
}

/** False when ADMIN_PASSWORD is missing or shorter than 8 characters: the admin page stays closed. */
export const adminEnabled = () => password() !== null;

function token(p: string) {
  return createHmac("sha256", p).update("greedy-adventures-admin-v1").digest("hex");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(attempt: string) {
  const p = password();
  return p !== null && same(token(attempt), token(p));
}

export function sessionValue() {
  const p = password();
  return p ? token(p) : null;
}

export async function isAdmin() {
  const expected = sessionValue();
  const got = (await cookies()).get(ADMIN_COOKIE)?.value;
  return expected !== null && got !== undefined && same(got, expected);
}
