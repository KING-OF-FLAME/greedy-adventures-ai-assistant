"use client";

import { useActionState } from "react";
import { saveNotifyEmail, saveSmtp, sendTestEmail, type NotifyState } from "./actions";

export type SmtpView = {
  host: string;
  port: number;
  user: string;
  from: string;
  hasPassword: boolean;
  /** Where sending is configured: here in /admin, in the environment, or not at all. */
  source: "admin" | "env" | null;
  sender: string | null;
};

const input =
  "mt-1.5 h-11 w-full rounded-full border border-line px-5 text-[15px] outline-none focus:border-ink placeholder:text-muted-2";
const label = "block text-[13px] font-medium text-ink";

export function NotifySettings({ email, smtp }: { email: string; smtp: SmtpView }) {
  const [saved, save, saving] = useActionState<NotifyState, FormData>(saveNotifyEmail, {});
  const [server, saveServer, savingServer] = useActionState<NotifyState, FormData>(saveSmtp, {});
  const [tested, test, testing] = useActionState<NotifyState>(sendTestEmail, {});
  const message = (s: NotifyState) =>
    s.error ? <p className="mt-2 text-[13px] text-danger">{s.error}</p> : s.ok ? <p className="mt-2 text-[13px] text-ink">{s.ok}</p> : null;

  return (
    <div className="mt-4 rounded-card border border-line p-5">
      <form action={save} className="flex flex-wrap items-end gap-3">
        <div className="min-w-[260px] flex-1">
          <label htmlFor="notify-email" className="block text-[13.5px] font-medium text-ink">
            Email for new leads
          </label>
          <input
            id="notify-email"
            name="email"
            type="email"
            defaultValue={email}
            placeholder="bookings@greedyadventures.com"
            className="mt-2 h-11 w-full rounded-full border border-line px-5 text-[15px] outline-none focus:border-ink"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white hover:bg-black disabled:opacity-60"
        >
          {saving ? "Saving" : "Save"}
        </button>
      </form>
      {message(saved)}

      <details className="mt-5 border-t border-line pt-4" open={!smtp.source}>
        <summary className="cursor-pointer text-[13.5px] font-medium text-ink">Mail server (sends the lead emails)</summary>
        <p className="mt-2 text-[13px] text-muted">
          For Gmail: host smtp.gmail.com, port 465, your Gmail address as username, and an app password from
          myaccount.google.com/apppasswords (2-Step Verification must be on). The password is stored encrypted and never
          shown again; leave it blank to keep the saved one.
        </p>
        <form action={saveServer} className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="smtp-host" className={label}>Host</label>
            <input id="smtp-host" name="host" defaultValue={smtp.host} placeholder="smtp.gmail.com" className={input} />
          </div>
          <div>
            <label htmlFor="smtp-port" className={label}>Port</label>
            <input id="smtp-port" name="port" inputMode="numeric" defaultValue={smtp.port || ""} placeholder="465" className={input} />
          </div>
          <div>
            <label htmlFor="smtp-user" className={label}>Username</label>
            <input id="smtp-user" name="user" defaultValue={smtp.user} placeholder="you@gmail.com" autoComplete="off" className={input} />
          </div>
          <div>
            <label htmlFor="smtp-pass" className={label}>Password</label>
            <input
              id="smtp-pass"
              name="pass"
              type="password"
              autoComplete="new-password"
              placeholder={smtp.hasPassword ? "Saved (leave blank to keep)" : "App password"}
              className={input}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="smtp-from" className={label}>Send as</label>
            <input id="smtp-from" name="from" defaultValue={smtp.from} placeholder="Greedy Adventures <you@gmail.com>" className={input} />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingServer}
              className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-[14px] font-medium text-white hover:bg-black disabled:opacity-60"
            >
              {savingServer ? "Saving" : "Save mail server"}
            </button>
          </div>
        </form>
      </details>
      {message(server)}

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <p className="text-[13.5px] text-muted">
          {smtp.source ? (
            <>
              Mail server connected{smtp.sender ? <>, sending from {smtp.sender}</> : null}
              {smtp.source === "env" ? " (from the environment settings)" : null}.
            </>
          ) : (
            <>Mail server not set up yet. Requests are still saved here.</>
          )}
        </p>
        <form action={test}>
          <button
            type="submit"
            disabled={testing || !smtp.source}
            className="inline-flex h-9 items-center rounded-full border border-line bg-white px-4 text-[13.5px] font-medium text-ink hover:border-ink-2 disabled:opacity-50"
          >
            {testing ? "Sending" : "Send test email"}
          </button>
        </form>
      </div>
      {message(tested)}
    </div>
  );
}
