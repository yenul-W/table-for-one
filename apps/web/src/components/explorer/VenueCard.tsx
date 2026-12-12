import {
  amenityLabel,
  chainFor,
  formatDistance,
  tagLabel,
  type VenueSummary,
} from "@table-for-one/core";
import Link from "next/link";
import { ChainMark } from "../ChainMark";
import { Stools } from "../Stools";

interface Props {
  venue: VenueSummary;
  selected: boolean;
  onHover: (id: string | null) => void;
}

export function VenueCard({ venue, selected, onHover }: Props) {
  const meta = [
    amenityLabel(venue.amenity),
    venue.suburb,
    formatDistance(venue.distance_m),
  ].filter(Boolean);
  const chain = chainFor(venue.brand_wikidata);

  return (
    <li id={`venue-${venue.id}`}>
      <Link
        href={`/venue/${venue.id}`}
        onMouseEnter={() => onHover(venue.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(venue.id)}
        className={`group relative block overflow-hidden rounded-soft bg-tile px-4 pt-3.5 pb-4 transition-colors duration-[350ms] hover:bg-tile-hover ${
          selected ? "ring-2 ring-rose" : ""
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="label text-muted">{meta.join(" · ")}</p>
            <h3 className="mt-1.5 text-[1.2rem] leading-snug font-medium tracking-[-0.02em]">
              {venue.name}
            </h3>
            {chain && <p className="text-sm text-muted">{chain.tagline}</p>}
          </div>
          {chain && <ChainMark chain={chain} />}
        </div>
        {!chain && venue.cuisine.length > 0 && (
          <p className="text-sm text-muted capitalize">
            {venue.cuisine.slice(0, 3).join(" · ").replaceAll("_", " ")}
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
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
        <span
          aria-hidden
          className="reveal label absolute right-0 bottom-0 rounded-tl-soft bg-page px-3 py-1.5 text-ink"
        >
          View place →
        </span>
      </Link>
    </li>
  );
}
