"use client";

import { useActionState } from "react";
import { saveNotifyEmail, sendTestEmail, type NotifyState } from "./actions";

export function NotifySettings({ email, smtpReady, from }: { email: string; smtpReady: boolean; from: string | null }) {
  const [saved, save, saving] = useActionState<NotifyState, FormData>(saveNotifyEmail, {});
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

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <p className="text-[13.5px] text-muted">
          {smtpReady ? (
            <>Mail server connected{from ? <>, sending from {from}</> : null}.</>
          ) : (
            <>Mail server not set up: add the SMTP settings in the environment. Requests are still saved here.</>
          )}
        </p>
        <form action={test}>
          <button
            type="submit"
            disabled={testing || !smtpReady}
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
