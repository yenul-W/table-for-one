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
import { LogoMark } from "../LogoMark";
import { SuburbSearch } from "./SuburbSearch";
import { VenueCard } from "./VenueCard";
import type { MapTarget, MapView } from "./VenueMap";

const VenueMap = dynamic(() => import("./VenueMap"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-tile" />,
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

const control =
  "rounded-soft border border-line px-3 py-1.5 text-sm transition-colors duration-[350ms] hover:border-ink";

export function Explorer() {
  const [view, setView] = useState<MapView | null>(null);
  const [tags, setTags] = useState<SoloTag[]>([]);
  const [sort, setSort] = useState<VenueQuery["sort"]>("score");
  const [me, setMe] = useState<LngLat | null>(null);
  const [venues, setVenues] = useState<VenueSummary[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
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

  // The place whose card is open on the map; gone if it drops out of the results.
  const openVenue = venues.find((v) => v.id === openId) ?? null;
  const closeCard = useCallback(() => setOpenId(null), []);

  function toggleTag(tag: SoloTag) {
    setTags((ts) =>
      ts.includes(tag) ? ts.filter((t) => t !== tag) : [...ts, tag],
    );
  }

  function locate() {
    if (!navigator.geolocation)
      return setNote(
        "Your browser can't share a location. Search a suburb instead.",
      );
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
            "You seem to be outside Sydney, so the map stays where it is.",
          );
        setMe(at);
        setSort("distance");
        setTarget({ kind: "point", at, zoom: 15.5, key: Date.now() });
      },
      () => {
        setLocating(false);
        setNote(
          "Couldn't find you. Allow location in your browser, or search a suburb instead.",
        );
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
          selectedId={selected ?? openVenue?.id ?? null}
          openVenue={openVenue}
          userLocation={me}
          target={target}
          onSelect={setOpenId}
          onClose={closeCard}
          onViewChange={setView}
        />
      </div>

      <section
        aria-label="Places"
        className={`absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-[0.8rem] border-t border-line bg-page transition-[height] duration-500 ease-quiet lg:relative lg:order-1 lg:h-full lg:min-h-0 lg:rounded-none lg:border-t-0 lg:border-r ${
          sheetOpen ? "h-[85dvh]" : "h-[42dvh]"
        }`}
      >
        <button
          type="button"
          onClick={() => setSheetOpen((o) => !o)}
          aria-expanded={sheetOpen}
          aria-label={sheetOpen ? "Show fewer places" : "Show more places"}
          className="flex justify-center py-2.5 lg:hidden"
        >
          <span className="h-1 w-9 rounded-full bg-line" />
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="px-4 pb-4 lg:px-7 lg:pt-8">
            <div className="hidden lg:block">
              <LogoMark size={64} strokeWidth={1.3} />
            </div>
            <h1 className="mt-5 hidden text-[clamp(3rem,5.2vw,4.5rem)] leading-[0.92] font-medium tracking-[-0.045em] lg:block">
              Table <br />
              for <span className="text-rose-ink">One</span>
            </h1>
            <p className="max-w-[24rem] text-ink lg:mt-5 lg:text-[1.05rem]">
              Quiet places to eat on your own in Sydney. Counter seats, bar
              stools, and nobody asking “just one?”
            </p>
            <p className="mt-1.5 hidden text-sm text-muted lg:block">
              Ratings come from tips by people who ate there alone.
            </p>
          </div>

          <div className="sticky top-0 z-10 space-y-3 border-b border-line bg-page px-4 pt-2 pb-4 lg:px-7">
            <SuburbSearch
              onPick={(_, bbox) => {
                setMe(null);
                setSort("score");
                setTarget({ kind: "bounds", bbox, key: Date.now() });
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={locate}
                disabled={locating}
                className={`${control} inline-flex items-center gap-1.5 disabled:opacity-60`}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                  <circle cx="6" cy="6" r="2.25" fill="currentColor" />
                  <circle
                    cx="6"
                    cy="6"
                    r="5"
                    stroke="currentColor"
                    fill="none"
                  />
                </svg>
                {locating ? "Finding you…" : "Near me"}
              </button>
              <div
                role="group"
                aria-label="Sort"
                className="flex gap-4 text-sm"
              >
                {(
                  [
                    ["score", "Best for one"],
                    ["distance", "Closest"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={sort === value}
                    onClick={() => setSort(value)}
                    className={`transition-colors duration-[350ms] ${
                      sort === value
                        ? "text-ink underline decoration-rose underline-offset-[6px]"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            {note && <p className="text-sm text-rose-ink">{note}</p>}

            <div className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
              <ul
                aria-label="Only show places with"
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
                        className={`inline-flex items-center gap-1 rounded-soft border px-2.5 py-1 text-[13px] whitespace-nowrap transition-colors duration-[350ms] ${
                          on
                            ? "border-sage bg-sage-tint text-sage-ink"
                            : "border-line hover:border-ink"
                        }`}
                      >
                        {on && <span aria-hidden>✓</span>}
                        {tagLabel(tag)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="px-4 pt-4 pb-10 lg:px-7">
            <StatusLine
              status={zoomedOut ? "too-large" : status}
              count={venues.length}
              filtered={tags.length > 0}
              onRetry={() => setRetry((r) => r + 1)}
            />
            {venues.length > 0 && !zoomedOut && (
              <ol className="mt-3 space-y-2">
                {venues.map((v) => (
                  <VenueCard
                    key={v.id}
                    venue={v}
                    selected={v.id === selected}
                    onHover={setSelected}
                  />
                ))}
              </ol>
            )}
          </div>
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
  const base = "label text-muted";
  if (status === "idle" || (status === "loading" && count === 0))
    return <p className={base}>Looking around…</p>;
  if (status === "too-large")
    return <p className={base}>Zoom in a little to see places.</p>;
  if (status === "error")
    return (
      <p className="text-sm text-muted">
        Couldn&apos;t load places. Check your connection, then try again.{" "}
        <button
          type="button"
          onClick={onRetry}
          className="text-ink underline decoration-rose underline-offset-4"
        >
          Try again
        </button>
      </p>
    );
  if (count === 0)
    return (
      <p className="text-sm text-muted">
        {filtered
          ? "Nothing here matches yet. Ratings grow as people share tips."
          : "No places in this part of the map. Try moving it."}
      </p>
    );
  return (
    <p className={base}>
      {count >= RESULT_CAP
        ? `Showing ${RESULT_CAP} places. Zoom in to see more.`
        : `${count} places here`}
    </p>
  );
}
