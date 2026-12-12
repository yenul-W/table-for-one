"use client";

import { SOLO_TAGS, TIP_MAX, tagLabel } from "@table-for-one/core";
import Script from "next/script";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { submitTip, type TipState } from "@/app/venue/[id]/actions";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}

// Every tip implies solo dining, so people don't pick that one.
const PICKABLE = SOLO_TAGS.filter((t) => t !== "solo-mentioned");
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export function TipForm({ venueId }: { venueId: string }) {
  const [state, action, pending] = useActionState<TipState, FormData>(
    submitTip,
    {
      status: "idle",
    },
  );
  const [body, setBody] = useState("");
  const [token, setToken] = useState("");
  // The result the person has since edited past, so its error stops showing.
  const [dismissed, setDismissed] = useState<TipState | null>(null);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const ids = useId();

  function renderWidget() {
    if (!window.turnstile || !widget.current || widgetId.current) return;
    widgetId.current = window.turnstile.render(widget.current, {
      sitekey: SITE_KEY,
      theme: "light",
      size: "flexible",
      appearance: "interaction-only",
      callback: (t: string) => setToken(t),
      "expired-callback": () => setToken(""),
      "error-callback": () => setToken(""),
    });
  }

  // Tokens are single-use: after a failed attempt, get a fresh one.
  useEffect(() => {
    if (state.status === "error" && widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
    }
  }, [state]);

  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
    },
    [],
  );

  if (state.status === "sent")
    return (
      <p
        role="status"
        className="rounded-soft bg-sage-tint px-4 py-3 text-sage-ink"
      >
        Thank you. Your tip will appear here once it&apos;s been checked.
      </p>
    );

  const error = state.status === "error" && state !== dismissed ? state : null;
  const over = body.trim().length > TIP_MAX;

  return (
    <form action={action} className="space-y-5" noValidate>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={renderWidget}
      />
      <input type="hidden" name="venueId" value={venueId} />
      <input type="hidden" name="turnstile" value={token} />

      <fieldset>
        <legend className="mb-2 text-sm text-muted">
          What made it easy? (optional)
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {PICKABLE.map((tag) => (
            <label key={tag} className="relative">
              <input
                type="checkbox"
                name="tags"
                value={tag}
                className="peer sr-only"
              />
              <span className="inline-flex cursor-pointer items-center rounded-soft border border-line px-2.5 py-1 text-[13px] transition-colors duration-[350ms] peer-checked:border-sage peer-checked:bg-sage-tint peer-checked:text-sage-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose hover:border-ink">
                {tagLabel(tag)}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-4">
          <label htmlFor={`${ids}-body`} className="text-sm text-muted">
            Your tip
          </label>
          <span
            className={`label ${over ? "text-rose-ink" : "text-muted"}`}
            aria-live="polite"
          >
            {body.trim().length} / {TIP_MAX}
          </span>
        </div>
        <textarea
          id={`${ids}-body`}
          name="body"
          rows={4}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setDismissed(state);
          }}
          placeholder="Sat at the counter, nobody rushed me."
          aria-invalid={error?.field === "body"}
          aria-describedby={`${ids}-hint ${error ? `${ids}-error` : ""}`}
          className="w-full resize-y rounded-soft border border-line bg-page px-3 py-2.5 placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <p id={`${ids}-hint`} className="mt-1.5 text-sm text-muted">
          It&apos;s anonymous. Please leave out names and personal details.
        </p>
      </div>

      <div ref={widget} />

      {error && (
        <p id={`${ids}-error`} role="alert" className="text-sm text-rose-ink">
          {error.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || over}
        className="rounded-soft bg-ink px-4 py-2 text-sm text-page transition-opacity duration-[350ms] hover:opacity-85 disabled:opacity-50"
      >
        {pending ? "Sending…" : "Share tip"}
      </button>
    </form>
  );
}
