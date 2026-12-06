import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// Encrypts small secrets (the SMTP password) before they are stored in the
// database. AES-256-GCM with a key derived from SETTINGS_SECRET, or from
// ADMIN_PASSWORD when that is not set. Changing that value makes stored
// secrets unreadable, so the admin enters them again.

function key() {
  const base = process.env.SETTINGS_SECRET || process.env.ADMIN_PASSWORD;
  if (!base) throw new Error("Set SETTINGS_SECRET or ADMIN_PASSWORD to store secrets.");
  return createHash("sha256").update(`greedy-settings:${base}`).digest();
}

export function seal(plain: string): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64"), c.getAuthTag().toString("base64"), data.toString("base64")].join(".");
}

/** Returns null when the value cannot be opened (for example after the key changed). */
export function open(sealed: string): string | null {
  try {
    const [v, iv, tag, data] = sealed.split(".");
    if (v !== "v1") return null;
    const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(tag, "base64"));
    return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}
