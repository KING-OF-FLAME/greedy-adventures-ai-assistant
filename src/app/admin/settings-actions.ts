"use server";

import { embed, generateText } from "ai";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, SESSION_HOURS, checkPassword, isAdmin, sessionValue } from "@/lib/admin/auth";
import { setSetting } from "@/lib/bookings/repo";
import { buildModel } from "@/lib/model";
import { seal } from "@/lib/secret/box";
import {
  KEY_ENV,
  PROVIDERS,
  forgetRuntimeSettings,
  hashPassword,
  savedKey,
  storedAi,
  type ProviderName,
  type StoredAi,
} from "@/lib/settings/runtime";

export type SettingsState = { ok?: string; error?: string };

const MODEL_ID = /^[\w.:/-]{1,100}$/;
const pause = () => new Promise((r) => setTimeout(r, 600));

/**
 * Saves the AI provider, model and keys. Blank provider or model means "use the
 * environment"; a blank key field keeps the saved key; "clear" removes it. The
 * resulting setup is tested with one tiny request before it is saved, so a typo
 * can't take the chat down.
 */
export async function saveAiSettings(_: SettingsState, form: FormData): Promise<SettingsState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const provider = String(form.get("provider") ?? "").trim();
  const model = String(form.get("model") ?? "").trim();
  if (provider && !PROVIDERS.includes(provider as ProviderName)) return { error: "Choose a provider." };
  if (model && !MODEL_ID.test(model)) return { error: "Enter a model name, for example gpt-4.1-mini." };

  const current = await storedAi();
  const next: StoredAi = { keys: { ...current.keys } };
  if (provider) next.provider = provider as ProviderName;
  if (model) next.model = model;
  const newKeys: Partial<Record<ProviderName, string>> = {};
  try {
    for (const p of PROVIDERS) {
      const typed = String(form.get(`key_${p}`) ?? "").trim();
      if (form.get(`clear_${p}`) === "on") delete next.keys![p];
      else if (typed) {
        if (typed.length < 10 || typed.length > 300 || /\s/.test(typed)) return { error: `That ${p} key does not look right.` };
        next.keys![p] = seal(typed);
        newKeys[p] = typed;
      }
    }
  } catch (e) {
    console.error("key seal failed", e);
    return { error: "Keys can't be stored: set SETTINGS_SECRET or ADMIN_PASSWORD in the environment first." };
  }

  // The setup the chat would use after saving, with the environment filling any gaps.
  const useProvider = (next.provider ?? process.env.AI_PROVIDER ?? "").trim() as ProviderName;
  const useModel = (next.model ?? process.env.AI_MODEL ?? "").trim();
  if (!PROVIDERS.includes(useProvider) || !useModel) return { error: "Set a provider and a model (here or in the environment)." };
  const keyFor = async (p: ProviderName) => {
    if (newKeys[p]) return newKeys[p];
    if (next.keys?.[p]) return (await savedKey(p)) ?? undefined;
    return process.env[KEY_ENV[p]]?.trim() || undefined;
  };
  const chatKey = await keyFor(useProvider);
  if (!chatKey) return { error: `No ${useProvider} key: add one here or set ${KEY_ENV[useProvider]}.` };
  try {
    await generateText({
      model: buildModel(useProvider, useModel, chatKey),
      prompt: "Reply with the word OK.",
      maxOutputTokens: 16,
      abortSignal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    console.error("model test failed", e);
    return { error: `Not saved: ${useProvider} / ${useModel} did not answer a test message. Check the model name and key.` };
  }
  // A new OpenAI key is also used for document search, so check it when the chat runs elsewhere.
  if (newKeys.openai && useProvider !== "openai") {
    try {
      const { createOpenAI } = await import("@ai-sdk/openai");
      await embed({ model: createOpenAI({ apiKey: newKeys.openai }).embeddingModel("text-embedding-3-small"), value: "test", abortSignal: AbortSignal.timeout(20000) });
    } catch (e) {
      console.error("openai key test failed", e);
      return { error: "Not saved: the OpenAI key did not work for document search." };
    }
  }

  const empty = !next.provider && !next.model && Object.keys(next.keys ?? {}).length === 0;
  try {
    await setSetting("ai", empty ? null : JSON.stringify(next));
  } catch (e) {
    console.error("ai settings save failed", e);
    return { error: "Could not save. Check the database settings." };
  }
  forgetRuntimeSettings();
  revalidatePath("/admin");
  return { ok: `Saved and tested: the chat uses ${useProvider} / ${useModel}.` };
}

async function renewSession() {
  (await cookies()).set(ADMIN_COOKIE, (await sessionValue())!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_HOURS * 3600,
  });
}

/** Changes the admin password (needs the current one). Other signed-in browsers are logged out. */
export async function changePassword(_: SettingsState, form: FormData): Promise<SettingsState> {
  if (!(await isAdmin())) return { error: "Sign in again." };
  const now = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const again = String(form.get("again") ?? "");
  if (!(await checkPassword(now))) {
    await pause();
    return { error: "The current password is not right." };
  }
  if (form.get("reset") === "on") {
    if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 8) {
      return { error: "ADMIN_PASSWORD is not set in the environment, so there is nothing to go back to." };
    }
    try {
      await setSetting("admin_password", null);
    } catch (e) {
      console.error("password reset failed", e);
      return { error: "Could not save. Check the database settings." };
    }
    forgetRuntimeSettings();
    await renewSession();
    revalidatePath("/admin");
    return { ok: "The password from the environment (ADMIN_PASSWORD) is used again." };
  }
  if (next.length < 8 || next.length > 200) return { error: "Use 8 to 200 characters for the new password." };
  if (next !== again) return { error: "The two new passwords are not the same." };
  try {
    await setSetting("admin_password", hashPassword(next));
  } catch (e) {
    console.error("password save failed", e);
    return { error: "Could not save. Check the database settings." };
  }
  forgetRuntimeSettings();
  await renewSession();
  revalidatePath("/admin");
  return { ok: "Password changed. Other signed-in browsers have to sign in again." };
}
