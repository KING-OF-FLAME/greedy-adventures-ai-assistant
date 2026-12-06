"use client";

import { useId, useState, type FormEvent } from "react";

// Shown when the assistant is not sure. Saves a call-back request only after
// the user leaves a number and presses the button.
export function HandoffCard({ topic }: { topic: string }) {
  const id = useId();
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/callbacks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, topic }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) setSentTo(body.callback.phone);
      else setError(body.fields?.phone?.[0] ?? body.error ?? "We couldn't save your number. Please try again.");
    } catch {
      setError("No connection. Check your internet and try again.");
    } finally {
      setSending(false);
    }
  }

  if (sentTo) {
    return (
      <section aria-label="Call back requested" className="rounded-card border border-line bg-white px-4 py-3.5">
        <p className="text-[15px] font-semibold">We&apos;ll call you back</p>
        <p className="mt-1 text-[13.5px] leading-snug text-muted">
          A person from Greedy Adventures will call <span className="text-ink tabular-nums">{sentTo}</span> about this.
        </p>
      </section>
    );
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Request a call back" className="rounded-card border border-line bg-white px-4 pt-3.5 pb-4">
      <p className="text-[15px] leading-snug font-semibold">I&apos;m not sure about this. Want a person to call you back?</p>
      <label htmlFor={id} className="mt-3 mb-1.5 block text-[12.5px] font-medium text-ink-2">
        Your phone number
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setError(null);
          }}
          aria-invalid={!!error}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink placeholder:text-muted-2 focus:border-ink-2 focus:outline-none aria-[invalid=true]:border-danger"
        />
        <button
          type="submit"
          disabled={sending}
          className="h-11 shrink-0 rounded-full bg-ink px-5 text-[14px] font-medium text-white transition hover:bg-black disabled:bg-muted"
        >
          {sending ? "Sending…" : "Call me"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-[12.5px] text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
