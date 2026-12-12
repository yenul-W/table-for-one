import {
  amenityLabel,
  chainFor,
  formatDistance,
  tagLabel,
  venueWebsite,
  type VenueSummary,
} from "@table-for-one/core";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChainMark } from "../ChainMark";
import { Stools } from "../Stools";

interface Props {
  venue: VenueSummary;
  onClose: () => void;
}

/** The card that opens above a dot on the map: a compact VenueCard. */
export function VenuePopup({ venue, onClose }: Props) {
  const viewLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    viewLink.current?.focus({ preventScroll: true });
  }, [venue.id]);

  const meta = [
    amenityLabel(venue.amenity),
    venue.suburb,
    formatDistance(venue.distance_m),
  ].filter(Boolean);
  const chain = chainFor(venue.brand_wikidata);
  const site = venueWebsite(venue);
  const link =
    "text-sm underline decoration-rose underline-offset-4 transition-colors duration-[350ms] hover:text-rose-ink";

  return (
    <div className="relative px-4 pt-3 pb-3.5 text-ink">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-soft text-muted transition-colors duration-[350ms] hover:text-ink"
      >
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
          <path
            d="M1 1l8 8M9 1l-8 8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div className="flex items-start gap-2.5 pr-6">
        {chain && <ChainMark chain={chain} size={32} />}
        <div className="min-w-0">
          <p className="label text-muted">{meta.join(" · ")}</p>
          <h3 className="mt-1 text-[1.05rem] leading-snug font-medium tracking-[-0.02em]">
            {venue.name}
          </h3>
          {chain && <p className="text-sm text-muted">{chain.tagline}</p>}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <Stools score={venue.solo_score} />
        {venue.tags.length > 0 ? (
          <ul className="flex flex-wrap gap-1">
            {venue.tags.slice(0, 2).map((t) => (
              <li
                key={t}
                className="rounded-soft bg-sage-tint px-1.5 py-0.5 text-xs text-sage-ink"
              >
                {tagLabel(t)}
              </li>
            ))}
          </ul>
        ) : (
          <span className="text-xs text-muted">Not rated yet</span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        <Link ref={viewLink} href={`/venue/${venue.id}`} className={link}>
          View place →
        </Link>
        {site && (
          <a
            href={site.url}
            target="_blank"
            rel="noopener nofollow"
            aria-label={`${site.chainName ?? venue.name} website (opens in a new tab)`}
            className={link}
          >
            Website ↗
          </a>
        )}
      </div>
    </div>
  );
}
