import type { Database } from "@table-for-one/core";

/** An element from an Overpass response (`out center tags`, `out tags` or `out ids`). */
export interface OsmElement {
  type: "node" | "way" | "relation" | "area";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export type VenueRow = Database["public"]["Tables"]["venues"]["Insert"] & {
  osm_type: "node" | "way" | "relation";
  last_seen_at: string;
};

/**
 * Splits the osm-venues query response: first every venue, then for each suburb
 * boundary an `area` element followed by the ids of the venues inside it.
 * A venue in overlapping boundaries keeps the first suburb listed.
 */
export function splitVenuesAndSuburbs(elements: OsmElement[]) {
  const venues: OsmElement[] = [];
  const suburbOf = new Map<string, string>();
  let suburb: string | null | undefined;

  for (const el of elements) {
    if (el.type === "area") {
      suburb = clean(el.tags?.name);
    } else if (suburb === undefined) {
      venues.push(el);
    } else if (suburb) {
      const key = `${el.type}/${el.id}`;
      if (!suburbOf.has(key)) suburbOf.set(key, suburb);
    }
  }
  return { venues, suburbOf };
}

/**
 * Maps an OSM element to a venue row, or null if it lacks a name, amenity or location.
 * `boundarySuburb` (from OSM suburb boundaries) beats the often-missing addr:* tags.
 */
export function toVenueRow(
  el: OsmElement,
  seenAt: string,
  boundarySuburb?: string,
): VenueRow | null {
  const tags = el.tags ?? {};
  const name = clean(tags.name);
  // Bakeries are shops in OSM, not amenities, but they're good quick solo stops.
  const amenity =
    clean(tags.amenity) ?? (clean(tags.shop) === "bakery" ? "bakery" : null);
  const point = el.type === "node" ? el : el.center;
  if (
    el.type === "area" ||
    !name ||
    !amenity ||
    point?.lat == null ||
    point.lon == null
  )
    return null;

  return {
    name,
    amenity,
    location: `SRID=4326;POINT(${point.lon} ${point.lat})`,
    address: address(tags),
    suburb:
      boundarySuburb ?? clean(tags["addr:suburb"]) ?? clean(tags["addr:city"]),
    cuisine: cuisine(tags.cuisine),
    opening_hours: clean(tags.opening_hours),
    website: website(tags.website ?? tags["contact:website"]),
    brand: clean(tags.brand),
    brand_wikidata: /^Q\d+$/.test(tags["brand:wikidata"] ?? "")
      ? tags["brand:wikidata"]!
      : null,
    osm_type: el.type,
    osm_id: el.id,
    last_seen_at: seenAt,
  };
}

function clean(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function address(tags: Record<string, string>): string | null {
  const street = clean(tags["addr:street"]);
  if (!street) return null;
  const number = clean(tags["addr:housenumber"]);
  const unit = clean(tags["addr:unit"]);
  const prefix = number && unit ? `${unit}/${number}` : number;
  return prefix ? `${prefix} ${street}` : street;
}

function cuisine(value: string | undefined): string[] {
  const items = (value ?? "")
    .split(/[;,]/)
    .map((c) => c.trim().toLowerCase().replace(/\s+/g, "_"))
    .filter(Boolean);
  return [...new Set(items)];
}

function website(value: string | undefined): string | null {
  const url = clean(value);
  if (!url) return null;
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}
