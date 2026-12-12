"use client";

import { useActionState } from "react";
import { sendSignInLink, type LinkState } from "../actions";

export function LoginForm({ linkError }: { linkError: boolean }) {
  const [state, action, pending] = useActionState<LinkState, FormData>(
    sendSignInLink,
    {
      status: "idle",
    },
  );

  if (state.status === "sent")
    return (
      <p
        role="status"
        className="rounded-soft bg-sage-tint px-4 py-3 text-sage-ink"
      >
        {state.message}
      </p>
    );

  return (
    <form action={action} className="space-y-4">
      {linkError && (
        <p role="alert" className="text-sm text-rose-ink">
          That sign-in link didn&apos;t work. It may have expired or already
          been used. Ask for a new one.
        </p>
      )}
      <div>
        <label htmlFor="email" className="mb-2 block text-sm text-muted">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-soft border border-line bg-page px-3 py-2.5 focus:border-ink focus:outline-none"
        />
      </div>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-rose-ink">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-soft bg-ink px-4 py-2 text-sm text-page transition-opacity duration-[350ms] hover:opacity-85 disabled:opacity-50"
      >
        {pending ? "Sending…" : "Email me a sign-in link"}
      </button>
    </form>
  );
}
