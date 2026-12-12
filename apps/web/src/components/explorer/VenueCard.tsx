import {
  amenityLabel,
  formatDistance,
  tagLabel,
  type VenueSummary,
} from "@table-for-one/core";
import Link from "next/link";
import { Stools } from "../Stools";

interface Props {
  venue: VenueSummary;
  index: number;
  selected: boolean;
  onHover: (id: string | null) => void;
}

export function VenueCard({ venue, index, selected, onHover }: Props) {
  const distance = formatDistance(venue.distance_m);
  return (
    <li
      id={`venue-${venue.id}`}
      className="rise"
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
    >
      <Link
        href={`/venue/${venue.id}`}
        onMouseEnter={() => onHover(venue.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(venue.id)}
        className={`docket block px-4 pt-4 pb-3 transition-transform duration-200 hover:-translate-y-0.5 ${
          selected ? "ring-2 ring-tomato" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.14em] text-ink-faint uppercase">
          <span className="truncate">
            № {String(index + 1).padStart(3, "0")} ·{" "}
            {amenityLabel(venue.amenity)}
            {venue.suburb ? ` · ${venue.suburb}` : ""}
          </span>
          {distance && <span className="shrink-0">{distance}</span>}
        </div>
        <h3 className="mt-1.5 font-display text-[1.35rem] leading-tight">
          {venue.name}
        </h3>
        {venue.cuisine.length > 0 && (
          <p className="mt-0.5 text-sm text-ink-soft capitalize">
            {venue.cuisine.slice(0, 3).join(" · ").replaceAll("_", " ")}
          </p>
        )}
        <div className="rule-dashed mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5">
          <Stools score={venue.solo_score} />
          {venue.tags.length > 0 ? (
            <ul className="flex flex-wrap gap-1">
              {venue.tags.slice(0, 2).map((t) => (
                <li
                  key={t}
                  className="bg-tomato-soft px-1.5 py-0.5 font-mono text-[10px] text-ink"
                >
                  {tagLabel(t)}
                </li>
              ))}
            </ul>
          ) : (
            <span className="font-mono text-[10px] text-ink-faint">
              No solo reports yet
            </span>
          )}
        </div>
      </Link>
    </li>
  );
}
