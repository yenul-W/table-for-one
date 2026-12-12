"use client";

import type { Bbox, SuburbMatch } from "@table-for-one/core";
import { useEffect, useId, useState } from "react";

/** Type-ahead suburb picker. Choosing one zooms the map to that suburb's venues. */
export function SuburbSearch({
  onPick,
}: {
  onPick: (suburb: string, bbox: Bbox) => void;
}) {
  const [q, setQ] = useState("");
  const [matches, setMatches] = useState<SuburbMatch[]>([]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const listId = useId();

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suburbs?q=${encodeURIComponent(term)}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) return;
        const { suburbs } = (await res.json()) as { suburbs: SuburbMatch[] };
        setMatches(suburbs);
        setActive(0);
      } catch {
        // Aborted or offline: keep the previous suggestions.
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const shown = q.trim().length >= 2 ? matches : [];

  function pick(m: SuburbMatch) {
    onPick(m.suburb, {
      minLng: m.min_lng,
      minLat: m.min_lat,
      maxLng: m.max_lng,
      maxLat: m.max_lat,
    });
    setQ(m.suburb);
    setOpen(false);
  }

  return (
    <div className="relative">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search suburbs
      </label>
      <input
        id={`${listId}-input`}
        type="search"
        role="combobox"
        aria-expanded={open && shown.length > 0}
        aria-controls={listId}
        aria-activedescendant={
          open && shown[active] ? `${listId}-${active}` : undefined
        }
        autoComplete="off"
        placeholder="Suburb — Newtown, Surry Hills…"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (!shown.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => (a + 1) % shown.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a - 1 + shown.length) % shown.length);
          } else if (e.key === "Enter" && shown[active]) {
            e.preventDefault();
            pick(shown[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className="w-full border-b-2 border-ink bg-transparent py-2 pr-2 font-display text-xl placeholder:text-ink-faint focus:border-tomato focus:outline-none"
      />
      {open && shown.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="docket absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-auto py-1"
        >
          {shown.map((m, i) => (
            <li
              key={m.suburb}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(m);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between px-3 py-2 ${
                i === active ? "bg-tomato-soft" : ""
              }`}
            >
              <span>{m.suburb}</span>
              <span className="font-mono text-xs text-ink-faint">
                {m.venue_count} places
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
