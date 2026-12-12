import { isSoloTag, type SoloTag } from "./solo-tags";

export interface Bbox {
  minLng: number;
  minLat: number;
  maxLng: number;
  maxLat: number;
}

export interface LngLat {
  lng: number;
  lat: number;
}

/** What the map/list asks for. Serialised as `?bbox=&tags=&sort=&near=`. */
export interface VenueQuery {
  bbox: Bbox;
  tags: SoloTag[];
  sort: "score" | "distance";
  near?: LngLat;
}

export type ParseResult =
  { ok: true; query: VenueQuery } | { ok: false; error: string };

// Greater Sydney spans ~1.1° each way; anything bigger is a mistake or a scrape.
const MAX_SPAN_DEG = 1.5;

export function parseVenueQuery(params: URLSearchParams): ParseResult {
  const bboxParam = params.get("bbox");
  if (!bboxParam) return { ok: false, error: "bbox is required" };
  const nums = parseNumbers(bboxParam, 4);
  if (!nums)
    return { ok: false, error: "bbox must be minLng,minLat,maxLng,maxLat" };
  const [minLng, minLat, maxLng, maxLat] = nums as [
    number,
    number,
    number,
    number,
  ];
  const bbox = { minLng, minLat, maxLng, maxLat };
  if (
    !validLngLat(minLng, minLat) ||
    !validLngLat(maxLng, maxLat) ||
    minLng >= maxLng ||
    minLat >= maxLat
  )
    return { ok: false, error: "bbox is out of range" };
  if (maxLng - minLng > MAX_SPAN_DEG || maxLat - minLat > MAX_SPAN_DEG)
    return { ok: false, error: "bbox is too large; zoom in" };

  const tags: SoloTag[] = [];
  for (const tag of (params.get("tags") ?? "").split(",").filter(Boolean)) {
    if (!isSoloTag(tag)) return { ok: false, error: `unknown tag: ${tag}` };
    tags.push(tag);
  }

  const sort = params.get("sort") ?? "score";
  if (sort !== "score" && sort !== "distance")
    return { ok: false, error: `unknown sort: ${sort}` };

  const nearNums = parseNumbers(params.get("near") ?? "", 2);
  const near =
    nearNums && validLngLat(nearNums[0]!, nearNums[1]!)
      ? { lng: nearNums[0]!, lat: nearNums[1]! }
      : undefined;

  return { ok: true, query: { bbox, tags, sort, near } };
}

export function venueQueryToParams(query: VenueQuery): URLSearchParams {
  const { bbox, tags, sort, near } = query;
  const params = new URLSearchParams({
    bbox: [bbox.minLng, bbox.minLat, bbox.maxLng, bbox.maxLat]
      .map(round)
      .join(","),
  });
  if (tags.length) params.set("tags", tags.join(","));
  params.set("sort", sort);
  if (near) params.set("near", [near.lng, near.lat].map(round).join(","));
  return params;
}

// 5 decimal places is ~1 m, plenty for a map view.
function round(n: number) {
  return n.toFixed(5);
}

function parseNumbers(value: string, count: number): number[] | null {
  const parts = value.split(",");
  if (parts.length !== count) return null;
  const nums = parts.map((p) => (p.trim() === "" ? NaN : Number(p)));
  return nums.every(Number.isFinite) ? nums : null;
}

function validLngLat(lng: number, lat: number) {
  return lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90;
}
