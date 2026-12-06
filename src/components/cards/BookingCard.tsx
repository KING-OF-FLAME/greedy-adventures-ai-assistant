"use client";

import Image from "next/image";
import { useId, useState, type FormEvent } from "react";
import type { ChatTools } from "@/lib/tools";
import { isoToday } from "@/lib/bookings/schema";
import { formatDate, formatTotal } from "@/lib/format";

type Proposal = Extract<ChatTools["proposeBooking"]["output"], { shown: true }>;
type Saved = { id: string; date: string; people: number; name: string; whatsapp: string };
type FieldErrors = Partial<Record<"date" | "people" | "name" | "whatsapp" | "packageId", string[]>>;

const inputClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink placeholder:text-muted-2 focus:border-ink-2 focus:outline-none aria-[invalid=true]:border-danger";

// Nothing is saved until the user presses Confirm here. The model only opens
// this card; the POST below is the one write in the whole app.
export function BookingCard({ proposal }: { proposal: Proposal }) {
  const uid = useId();
  const today = isoToday();
  const [date, setDate] = useState(proposal.date && proposal.date >= today ? proposal.date : "");
  const [people, setPeople] = useState(proposal.people);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);

  async function confirm(e: FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setErrors({});
    setFormError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceId: proposal.experienceId,
          packageId: proposal.packageId,
          date,
          people,
          name,
          whatsapp,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setSaved(body.booking);
      } else {
        setErrors(body.fields ?? {});
        setFormError(body.error ?? "We couldn't send your request. Please try again.");
      }
    } catch {
      setFormError("No connection. Check your internet and press Confirm again.");
    } finally {
      setSending(false);
    }
  }

  // Editing a field clears its old error.
  function edit<T>(key: keyof FieldErrors, set: (v: T) => void) {
    return (v: T) => {
      set(v);
      setErrors((prev) => ({ ...prev, [key]: undefined }));
      setFormError(null);
    };
  }

  if (saved) return <Receipt proposal={proposal} booking={saved} />;

  const err = (k: keyof FieldErrors) => errors[k]?.[0];

  return (
    <form onSubmit={confirm} noValidate className="overflow-hidden rounded-card border border-line bg-white" aria-label="Booking request">
      <Summary proposal={proposal} />
      <div className="space-y-3.5 px-4 pt-3.5 pb-4">
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <Field id={`${uid}-date`} label="Date" error={err("date")}>
            <input
              id={`${uid}-date`}
              type="date"
              required
              min={today}
              value={date}
              onChange={(e) => edit("date", setDate)(e.target.value)}
              aria-invalid={!!err("date")}
              className={inputClass}
            />
          </Field>
          <Field id={`${uid}-people`} label="People" error={err("people")}>
            <div className="flex h-11 items-center rounded-xl border border-line">
              <button
                type="button"
                onClick={() => setPeople((n) => Math.max(1, n - 1))}
                disabled={people <= 1}
                aria-label="One person fewer"
                className="grid h-full w-10 place-items-center text-lg text-ink disabled:text-line"
              >
                −
              </button>
              <output id={`${uid}-people`} aria-live="polite" className="w-6 text-center text-[15px] font-medium tabular-nums">
                {people}
              </output>
              <button
                type="button"
                onClick={() => setPeople((n) => Math.min(proposal.maxPeople, n + 1))}
                disabled={people >= proposal.maxPeople}
                aria-label="One more person"
                className="grid h-full w-10 place-items-center text-lg text-ink disabled:text-line"
              >
                +
              </button>
            </div>
          </Field>
        </div>
        <Field id={`${uid}-name`} label="Your name" error={err("name")}>
          <input
            id={`${uid}-name`}
            autoComplete="name"
            required
            value={name}
            onChange={(e) => edit("name", setName)(e.target.value)}
            aria-invalid={!!err("name")}
            className={inputClass}
          />
        </Field>
        <Field id={`${uid}-wa`} label="WhatsApp number" error={err("whatsapp")}>
          <input
            id={`${uid}-wa`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            required
            value={whatsapp}
            onChange={(e) => edit("whatsapp", setWhatsapp)(e.target.value)}
            aria-invalid={!!err("whatsapp")}
            className={inputClass}
          />
        </Field>

        <div className="flex items-end justify-between gap-3 border-t border-line pt-3.5">
          <p className="text-[12px] text-muted tabular-nums">
            {people > 1 ? `${people} × ${proposal.price.display}` : "Per person"}
            <strong className="block text-[19px] font-semibold tracking-[-0.01em] text-ink">
              {formatTotal(proposal.price, people)}
            </strong>
          </p>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[15px] font-medium text-white transition hover:bg-black disabled:bg-muted"
          >
            {sending ? "Sending…" : "Confirm"}
          </button>
        </div>
        {formError && (
          <p role="alert" className="text-[13px] text-danger">
            {formError}
          </p>
        )}
        <p className="text-[12px] leading-snug text-muted">
          Confirm sends a booking request. Nothing is charged here; the team confirms your date on WhatsApp.
        </p>
      </div>
    </form>
  );
}

function Summary({ proposal }: { proposal: Proposal }) {
  return (
    <div className="flex gap-3 border-b border-line p-3">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-mist">
        <Image src={proposal.photo.url} alt={proposal.photo.alt} fill sizes="64px" className="object-cover" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[12px] text-muted">{proposal.experienceName}</p>
        <p className="text-[15px] leading-tight font-semibold">{proposal.packageName}</p>
        <p className="mt-0.5 text-[13px] text-ink-2 tabular-nums">{proposal.price.display} per person</p>
      </div>
    </div>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[12.5px] font-medium text-ink-2">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-[12.5px] text-danger">{error}</p>}
    </div>
  );
}

function Receipt({ proposal, booking }: { proposal: Proposal; booking: Saved }) {
  const ref = `GA-${booking.id.slice(0, 8).toUpperCase()}`;
  return (
    <section className="overflow-hidden rounded-card border border-line bg-white" aria-label="Booking request sent">
      <div className="border-b border-line px-4 pt-4 pb-3.5">
        <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">Request sent</p>
        <p className="display mt-1.5 text-[30px]">You&apos;re on the list</p>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 px-4 py-3.5 text-[14px]">
        <dt className="text-muted">Reference</dt>
        <dd className="font-medium tabular-nums">{ref}</dd>
        <dt className="text-muted">Jump</dt>
        <dd>
          {proposal.experienceName}, {proposal.packageName}
        </dd>
        <dt className="text-muted">Date</dt>
        <dd>{formatDate(booking.date)}</dd>
        <dt className="text-muted">People</dt>
        <dd className="tabular-nums">{booking.people}</dd>
        <dt className="text-muted">Price</dt>
        <dd className="tabular-nums">
          {formatTotal(proposal.price, booking.people)}
          {booking.people > 1 && <span className="text-muted"> ({proposal.price.display} per person)</span>}
        </dd>
        <dt className="text-muted">WhatsApp</dt>
        <dd className="tabular-nums">{booking.whatsapp}</dd>
      </dl>
      <p className="border-t border-line px-4 py-3 text-[12.5px] leading-snug text-muted">
        This is a request, not a confirmed slot. Greedy Adventures will message {booking.name.split(" ")[0]} on WhatsApp to confirm the date.
      </p>
    </section>
  );
}
