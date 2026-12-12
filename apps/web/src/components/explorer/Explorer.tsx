"use client";

import {
  SOLO_TAGS,
  tagLabel,
  venueQueryToParams,
  type Bbox,
  type LngLat,
  type SoloTag,
  type VenueQuery,
  type VenueSummary,
} from "@table-for-one/core";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { SuburbSearch } from "./SuburbSearch";
import { VenueCard } from "./VenueCard";
import type { MapTarget, MapView } from "./VenueMap";

const VenueMap = dynamic(() => import("./VenueMap"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 animate-pulse bg-paper-sunk" />
  ),
});

// Town Hall, where most of Sydney's counter seats cluster.
const START: LngLat = { lng: 151.2069, lat: -33.8732 };
const SYDNEY: Bbox = {
  minLng: 150.2,
  minLat: -34.4,
  maxLng: 151.4,
  maxLat: -33.3,
};
const MAX_SPAN = 1.5; // matches the API's limit
const RESULT_CAP = 200; // venues_in_bbox default

type Status = "idle" | "loading" | "ready" | "error" | "too-large";

function tooLarge(view: MapView | null) {
  if (!view) return false;
  const { bbox } = view;
  return (
    bbox.maxLng - bbox.minLng > MAX_SPAN || bbox.maxLat - bbox.minLat > MAX_SPAN
  );
}

export function Explorer() {
  const [view, setView] = useState<MapView | null>(null);
  const [tags, setTags] = useState<SoloTag[]>([]);
  const [sort, setSort] = useState<VenueQuery["sort"]>("score");
  const [me, setMe] = useState<LngLat | null>(null);
  const [venues, setVenues] = useState<VenueSummary[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [target, setTarget] = useState<MapTarget | null>(null);
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Zoomed out too far: show a prompt instead of fetching (the API would refuse anyway).
  const zoomedOut = tooLarge(view);

  useEffect(() => {
    if (!view || tooLarge(view)) return;
    const params = venueQueryToParams({
      bbox: view.bbox,
      tags,
      sort,
      near: me ?? view.center,
    });
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setStatus("loading");
      try {
        const res = await fetch(`/api/venues?${params}`, {
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as { venues: VenueSummary[] };
        setVenues(body.venues);
        setStatus("ready");
      } catch (err) {
        if ((err as Error).name !== "AbortError") setStatus("error");
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [view, tags, sort, me, retry]);

  const select = useCallback((id: string) => {
    setSelected(id);
    setSheetOpen(true);
    document
      .getElementById(`venue-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);

  function toggleTag(tag: SoloTag) {
    setTags((ts) =>
      ts.includes(tag) ? ts.filter((t) => t !== tag) : [...ts, tag],
    );
  }

  function locate() {
    if (!navigator.geolocation)
      return setNote("Your browser can't share a location.");
    setLocating(true);
    setNote(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        const at = { lng: coords.longitude, lat: coords.latitude };
        const inSydney =
          at.lng > SYDNEY.minLng &&
          at.lng < SYDNEY.maxLng &&
          at.lat > SYDNEY.minLat &&
          at.lat < SYDNEY.maxLat;
        if (!inSydney)
          return setNote(
            "You look to be outside Sydney, so the map stays put.",
          );
        setMe(at);
        setSort("distance");
        setTarget({ kind: "point", at, zoom: 15.5, key: Date.now() });
      },
      () => {
        setLocating(false);
        setNote("Couldn't get your location. Check the browser's permission.");
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }

  return (
    <div className="relative min-h-0 flex-1 lg:grid lg:grid-cols-[minmax(22rem,27rem)_1fr] lg:grid-rows-[minmax(0,1fr)]">
      <div className="absolute inset-0 lg:relative lg:order-2">
        <VenueMap
          initialCenter={START}
          initialZoom={15}
          venues={venues}
          selectedId={selected}
          userLocation={me}
          target={target}
          onSelect={select}
          onViewChange={setView}
        />
      </div>

      <section
        aria-label="Venues"
        className={`absolute inset-x-0 bottom-0 z-20 flex flex-col border-t border-rule bg-paper transition-[height] duration-300 ease-out lg:relative lg:order-1 lg:h-full lg:min-h-0 lg:border-t-0 lg:border-r ${
          sheetOpen ? "h-[85dvh]" : "h-[42dvh]"
        }`}
      >
        <button
          type="button"
          onClick={() => setSheetOpen((o) => !o)}
          aria-expanded={sheetOpen}
          aria-label={sheetOpen ? "Shrink the list" : "Expand the list"}
          className="flex justify-center py-2 lg:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-rule" />
        </button>

        <div className="space-y-4 px-4 pb-3 lg:px-6 lg:pt-6">
          <SuburbSearch
            onPick={(_, bbox) => {
              setMe(null);
              setSort("score");
              setTarget({ kind: "bounds", bbox, key: Date.now() });
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={locate}
              disabled={locating}
              className="inline-flex items-center gap-1.5 bg-ink px-3 py-1.5 font-mono text-xs text-paper transition-opacity disabled:opacity-60"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                <circle cx="6" cy="6" r="2.5" fill="currentColor" />
                <circle cx="6" cy="6" r="5" stroke="currentColor" fill="none" />
              </svg>
              {locating ? "Locating…" : "Near me"}
            </button>
            <div
              role="group"
              aria-label="Sort"
              className="inline-flex border border-ink font-mono text-xs"
            >
              {(
                [
                  ["score", "Best for solo"],
                  ["distance", "Nearest"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={sort === value}
                  onClick={() => setSort(value)}
                  className={`px-2.5 py-1.5 ${sort === value ? "bg-ink text-paper" : ""}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {note && <p className="font-mono text-xs text-tomato">{note}</p>}

          <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
            <ul
              aria-label="Filter by solo-friendly features"
              className="flex gap-1.5 lg:flex-wrap"
            >
              {SOLO_TAGS.map((tag) => {
                const on = tags.includes(tag);
                return (
                  <li key={tag} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleTag(tag)}
                      className={`border px-2.5 py-1 text-xs whitespace-nowrap transition-colors ${
                        on
                          ? "border-tomato bg-tomato text-on-tomato"
                          : "border-rule hover:border-ink"
                      }`}
                    >
                      {tagLabel(tag)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-8 lg:px-6">
          <StatusLine
            status={zoomedOut ? "too-large" : status}
            count={venues.length}
            filtered={tags.length > 0}
            onRetry={() => setRetry((r) => r + 1)}
          />
          {venues.length > 0 && !zoomedOut && (
            <ol className="mt-4 space-y-5">
              {venues.map((v, i) => (
                <VenueCard
                  key={v.id}
                  venue={v}
                  index={i}
                  selected={v.id === selected}
                  onHover={setSelected}
                />
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}

function StatusLine({
  status,
  count,
  filtered,
  onRetry,
}: {
  status: Status;
  count: number;
  filtered: boolean;
  onRetry: () => void;
}) {
  const base = "font-mono text-xs text-ink-soft";
  if (status === "idle" || (status === "loading" && count === 0))
    return (
      <p className={base}>
        Pulling dockets<span className="animate-pulse">_</span>
      </p>
    );
  if (status === "too-large")
    return <p className={base}>Zoom in to see places to eat.</p>;
  if (status === "error")
    return (
      <p className={base}>
        Couldn&apos;t load venues.{" "}
        <button
          type="button"
          onClick={onRetry}
          className="text-tomato underline"
        >
          Try again
        </button>
      </p>
    );
  if (count === 0)
    return (
      <p className={base}>
        {filtered
          ? "Nothing here with those features yet. Ratings build up as diners share tips."
          : "No places in view. Try moving the map."}
      </p>
    );
  return (
    <p className={base}>
      {count >= RESULT_CAP
        ? `Top ${RESULT_CAP} in view, zoom in for more`
        : `${count} places in view`}
      {status === "loading" && (
        <span className="animate-pulse"> · updating</span>
      )}
    </p>
  );
}
