"use client";

import { useActionState } from "react";
import { saveFaq, savePackage, type FormState } from "./knowledge-actions";

const field =
  "mt-1.5 w-full rounded-2xl border border-line bg-white px-4 py-2.5 text-[14.5px] text-ink outline-none focus:border-ink placeholder:text-muted-2";
const label = "block text-[12.5px] font-medium text-ink-2";
const primary =
  "inline-flex h-9 items-center rounded-full bg-ink px-4 text-[13.5px] font-medium text-white hover:bg-black disabled:opacity-60";

function Status({ s }: { s: FormState }) {
  if (s.error) return <p className="text-[13px] text-danger">{s.error}</p>;
  if (s.ok) return <p className="text-[13px] text-ink">{s.ok}</p>;
  return null;
}

/** Writes or edits an FAQ. With feedbackId it answers an item from "Needs an answer". */
export function FaqForm(props: { id?: string; feedbackId?: string; draft?: string; question?: string; answer?: string; submit: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveFaq, {});
  return (
    <form action={action} className="space-y-2.5">
      {props.id && <input type="hidden" name="id" value={props.id} />}
      {props.feedbackId && <input type="hidden" name="feedbackId" value={props.feedbackId} />}
      {props.draft && <input type="hidden" name="draft" value={props.draft} />}
      <div>
        <label className={label}>
          Question
          <input name="question" defaultValue={props.question} className={field} placeholder="What is the minimum age?" />
        </label>
      </div>
      <div>
        <label className={label}>
          Answer the assistant should give
          <textarea name="answer" defaultValue={props.answer} rows={3} className={field} placeholder="Write the answer as you would say it to a customer." />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Saving" : props.submit}
        </button>
        <Status s={state} />
      </div>
    </form>
  );
}

export type PackageFormValues = {
  experienceId: string;
  packageId?: string;
  name?: string;
  description?: string;
  price?: number;
  currency?: string;
  included?: string[];
};

/** Adds a package (with an experience picker) or edits one. */
export function PackageForm(props: { values: PackageFormValues; experiences?: { id: string; name: string }[]; submit: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(savePackage, {});
  const v = props.values;
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      {props.experiences ? (
        <div className="sm:col-span-2">
          <label className={label}>
            Experience
            <select name="experienceId" defaultValue={v.experienceId} className={field}>
              {props.experiences.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <input type="hidden" name="experienceId" value={v.experienceId} />
      )}
      {v.packageId && <input type="hidden" name="packageId" value={v.packageId} />}
      <div className="sm:col-span-2">
        <label className={label}>
          Package name
          <input name="name" defaultValue={v.name} className={field} placeholder="Sunrise Jump" />
        </label>
      </div>
      <div>
        <label className={label}>
          Price per person
          <input name="price" inputMode="decimal" defaultValue={v.price ?? ""} className={field} placeholder="9500" />
        </label>
      </div>
      <div>
        <label className={label}>
          Currency
          <input name="currency" defaultValue={v.currency ?? ""} className={field} placeholder="THB" maxLength={3} />
        </label>
      </div>
      <div className="sm:col-span-2">
        <label className={label}>
          Description
          <input name="description" defaultValue={v.description} className={field} />
        </label>
      </div>
      <div className="sm:col-span-2">
        <label className={label}>
          What is included (one per line)
          <textarea name="included" defaultValue={v.included?.join("\n")} rows={4} className={field} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className={primary}>
          {pending ? "Saving" : props.submit}
        </button>
        <Status s={state} />
      </div>
    </form>
  );
}

/** A submit button that asks first. Used for permanent actions. */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
