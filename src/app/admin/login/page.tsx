"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { Logo } from "@/components/logo";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <div className="grid min-h-dvh place-items-center px-5">
      <form action={action} className="w-full max-w-sm rounded-3xl border border-line bg-card p-8">
        <Logo />
        <p className="mt-1 text-sm text-muted">Admin sign in</p>
        <label className="mt-8 grid gap-1.5 text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            className="rounded-xl border border-line bg-paper px-4 py-3 outline-none focus:border-ink"
          />
        </label>
        {state.error && <p className="mt-3 text-sm text-red-700">{state.error}</p>}
        <button
          disabled={pending}
          className="mt-6 w-full rounded-full bg-ink py-3 font-medium text-paper disabled:opacity-60"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
