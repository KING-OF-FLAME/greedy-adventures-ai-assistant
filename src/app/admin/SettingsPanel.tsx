"use client";

import { useActionState } from "react";
import { changePassword, saveAiSettings, type SettingsState } from "./settings-actions";

/** What the browser may know about a key: where it comes from and, for a saved one, its last 4 characters. */
export type KeyView = { provider: "openai" | "groq" | "google"; label: string; env: string; saved: string | null; fromEnv: boolean };

export type SettingsView = {
  provider: string;
  model: string;
  savedProvider: string;
  savedModel: string;
  envProvider: string;
  envModel: string;
  keys: KeyView[];
  passwordSource: "admin" | "env" | null;
  canStoreSecrets: boolean;
};

const input =
  "mt-1.5 h-11 w-full rounded-full border border-line bg-white px-5 text-[15px] outline-none focus:border-ink placeholder:text-muted-2";
const label = "block text-[13px] font-medium text-ink";
const primary =
  "inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white hover:bg-black disabled:opacity-60";

function Message({ s }: { s: SettingsState }) {
  if (s.error) return <p className="mt-2 text-[13px] text-danger">{s.error}</p>;
  if (s.ok) return <p className="mt-2 text-[13px] text-ink">{s.ok}</p>;
  return null;
}

export function SettingsPanel({ view }: { view: SettingsView }) {
  const [ai, saveAi, savingAi] = useActionState<SettingsState, FormData>(saveAiSettings, {});
  const [pw, savePw, savingPw] = useActionState<SettingsState, FormData>(changePassword, {});

  return (
    <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
      <div className="rounded-card border border-line p-5">
        <h3 className="text-[15px] font-semibold text-ink">AI model and keys</h3>
        <p className="mt-1 text-[13px] text-muted">
          In use now: <span className="text-ink">{view.provider} / {view.model}</span>. Leave a field blank to use the
          environment value. Saved keys are encrypted and never shown again; a test message is sent before anything is
          saved.
        </p>
        <form action={saveAi} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ai-provider" className={label}>Provider</label>
            <select id="ai-provider" name="provider" defaultValue={view.savedProvider} className={input}>
              <option value="">Environment ({view.envProvider || "not set"})</option>
              <option value="openai">OpenAI</option>
              <option value="groq">Groq</option>
              <option value="google">Google Gemini</option>
            </select>
          </div>
          <div>
            <label htmlFor="ai-model" className={label}>Model</label>
            <input
              id="ai-model"
              name="model"
              defaultValue={view.savedModel}
              placeholder={view.envModel ? `Environment: ${view.envModel}` : "gpt-4.1-mini"}
              autoComplete="off"
              className={input}
            />
          </div>
          {view.keys.map((k) => (
            <div key={k.provider} className="sm:col-span-2">
              <label htmlFor={`key-${k.provider}`} className={label}>
                {k.label} key{" "}
                <span className="font-normal text-muted">
                  {k.saved ? `saved here, ends in ${k.saved}` : k.fromEnv ? `from ${k.env}` : "not set"}
                </span>
              </label>
              <input
                id={`key-${k.provider}`}
                name={`key_${k.provider}`}
                type="password"
                autoComplete="new-password"
                disabled={!view.canStoreSecrets}
                placeholder={k.saved ? "Saved (leave blank to keep)" : "Paste a new key"}
                className={input}
              />
              {k.saved && (
                <label className="mt-1.5 inline-flex items-center gap-2 text-[13px] text-muted">
                  <input type="checkbox" name={`clear_${k.provider}`} className="accent-ink" /> Remove the saved key
                  (use {k.env})
                </label>
              )}
            </div>
          ))}
          <div className="sm:col-span-2">
            <button type="submit" disabled={savingAi} className={primary}>
              {savingAi ? "Testing and saving" : "Test and save"}
            </button>
          </div>
        </form>
        <Message s={ai} />
        {!view.canStoreSecrets && (
          <p className="mt-2 text-[13px] text-muted">To save keys here, set SETTINGS_SECRET or ADMIN_PASSWORD in the environment.</p>
        )}
      </div>

      <div className="rounded-card border border-line p-5">
        <h3 className="text-[15px] font-semibold text-ink">Admin password</h3>
        <p className="mt-1 text-[13px] text-muted">
          {view.passwordSource === "admin"
            ? "Set here. ADMIN_PASSWORD in the environment is the fallback."
            : "From ADMIN_PASSWORD in the environment. A new one set here takes over."}{" "}
          It is stored as a one-way hash. Changing it signs out other browsers.
        </p>
        <form action={savePw} className="mt-3 grid gap-3">
          <div>
            <label htmlFor="pw-current" className={label}>Current password</label>
            <input id="pw-current" name="current" type="password" autoComplete="current-password" required className={input} />
          </div>
          <div>
            <label htmlFor="pw-next" className={label}>New password</label>
            <input id="pw-next" name="next" type="password" autoComplete="new-password" minLength={8} className={input} />
          </div>
          <div>
            <label htmlFor="pw-again" className={label}>New password again</label>
            <input id="pw-again" name="again" type="password" autoComplete="new-password" minLength={8} className={input} />
          </div>
          {view.passwordSource === "admin" && (
            <label className="inline-flex items-center gap-2 text-[13px] text-muted">
              <input type="checkbox" name="reset" className="accent-ink" /> Go back to ADMIN_PASSWORD from the environment
            </label>
          )}
          <div>
            <button type="submit" disabled={savingPw} className={primary}>
              {savingPw ? "Saving" : "Change password"}
            </button>
          </div>
        </form>
        <Message s={pw} />
      </div>

      <p className="text-[13px] text-muted lg:col-span-2">
        Stay in the environment: SUPABASE_URL, SUPABASE_SECRET_KEY, CRON_SECRET, SETTINGS_SECRET and
        EMBED_ALLOWED_ORIGINS. The app needs the first ones to reach this database at all, the secret key protects what is
        saved here, and the embed origins are read when the site is built.
      </p>
    </div>
  );
}
