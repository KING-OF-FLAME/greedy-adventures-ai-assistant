"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mx-auto mt-16 max-w-sm rounded-card border border-line bg-white p-6">
      <h2 className="display text-[32px]">Sign in</h2>
      <p className="mt-1 text-[14px] text-muted">Booking requests and call backs from the chat.</p>
      <label htmlFor="password" className="mt-6 block text-[13.5px] font-medium text-ink">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        autoFocus
        aria-invalid={state.error ? true : undefined}
        aria-describedby={state.error ? "password-error" : undefined}
        className="mt-2 h-12 w-full rounded-full border border-line px-5 text-[15px] outline-none focus:border-ink"
      />
      {state.error && (
        <p id="password-error" className="mt-2 text-[13px] text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="mt-5 inline-flex h-[46px] w-full items-center justify-center rounded-full bg-ink text-[15px] font-medium text-white hover:bg-black disabled:opacity-60"
      >
        {pending ? "Checking" : "Sign in"}
      </button>
    </form>
  );
}
