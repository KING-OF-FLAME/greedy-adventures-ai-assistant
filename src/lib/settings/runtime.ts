import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { getSetting } from "@/lib/bookings/repo";
import { open } from "@/lib/secret/box";

// Settings the team can change in /admin without a redeploy: the AI provider,
// model and API keys, and the admin password. Each one falls back to its
// environment variable when nothing is saved, so an empty settings row never
// breaks the app. Read on the server only; keys never leave it.

export const PROVIDERS = ["openai", "groq", "google"] as const;
export type ProviderName = (typeof PROVIDERS)[number];
export const KEY_ENV: Record<ProviderName, string> = {
  openai: "OPENAI_API_KEY",
  groq: "GROQ_API_KEY",
  google: "GOOGLE_GENERATIVE_AI_API_KEY",
};

/** What is stored under the 'ai' setting. Keys are sealed (see lib/secret/box). */
export type StoredAi = { provider?: ProviderName; model?: string; keys?: Partial<Record<ProviderName, string>> };

type Snapshot = { ai: StoredAi; passwordHash: string | null; at: number };
const TTL = 5000;
const cache = globalThis as unknown as { __gaRuntime?: Snapshot | null };

async function read(): Promise<Snapshot> {
  const hit = cache.__gaRuntime;
  if (hit && Date.now() - hit.at < TTL) return hit;
  let ai: StoredAi = {};
  let passwordHash: string | null = null;
  try {
    const [rawAi, rawPass] = await Promise.all([getSetting("ai"), getSetting("admin_password")]);
    if (rawAi) ai = JSON.parse(rawAi) as StoredAi;
    passwordHash = rawPass;
  } catch (e) {
    // No database, or it is unreachable: the environment variables still work.
    console.error("runtime settings read failed, using env", e);
  }
  const snap = { ai, passwordHash, at: Date.now() };
  cache.__gaRuntime = snap;
  return snap;
}

/** Call after saving, so the next request reads the new values. */
export function forgetRuntimeSettings() {
  cache.__gaRuntime = null;
}

export const storedAi = async () => (await read()).ai;
export const storedPasswordHash = async () => (await read()).passwordHash;

/** Provider and model in use: the /admin value, else AI_PROVIDER and AI_MODEL. */
export async function modelConfig(): Promise<{ provider: ProviderName; modelId: string; source: "admin" | "env" }> {
  const ai = await storedAi();
  const provider = (ai.provider ?? process.env.AI_PROVIDER ?? "").trim() as ProviderName;
  const modelId = (ai.model ?? process.env.AI_MODEL ?? "").trim();
  if (!PROVIDERS.includes(provider)) throw new Error(`AI_PROVIDER must be one of: ${PROVIDERS.join(", ")}.`);
  if (!modelId) throw new Error("AI_MODEL is not set.");
  return { provider, modelId, source: ai.provider || ai.model ? "admin" : "env" };
}

/** The API key saved in /admin for a provider, opened. Null when none is saved or it cannot be opened. */
export async function savedKey(provider: ProviderName): Promise<string | null> {
  const sealed = (await storedAi()).keys?.[provider];
  return sealed ? open(sealed) : null;
}

/** The API key for a provider: the /admin value, else its environment variable. */
export async function providerKey(provider: ProviderName): Promise<string | undefined> {
  return (await savedKey(provider)) || process.env[KEY_ENV[provider]]?.trim() || undefined;
}

// Admin password, stored as scrypt(salt, password). The env ADMIN_PASSWORD stays
// the fallback and the way back in when nothing is saved.
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyHash(password: string, stored: string): boolean {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64");
  const got = scryptSync(password, Buffer.from(salt, "base64"), want.length);
  return got.length === want.length && timingSafeEqual(got, want);
}
