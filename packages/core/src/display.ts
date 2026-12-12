import type { SoloTag } from "./solo-tags";

/** A 0..1 solo score as 0..5 counter stools. Any evidence at all earns one stool. */
export function stools(score: number | null | undefined): number {
  if (!score || score <= 0) return 0;
  return Math.min(5, Math.max(1, Math.round(score * 5)));
}

const AMENITY_LABELS: Record<string, string> = {
  restaurant: "Restaurant",
  cafe: "Cafe",
  fast_food: "Fast food",
  food_court: "Food court",
  bar: "Bar",
  pub: "Pub",
  bakery: "Bakery",
};

export function amenityLabel(amenity: string): string {
  return AMENITY_LABELS[amenity] ?? sentenceCase(amenity);
}

const TAG_LABELS: Record<SoloTag, string> = {
  "counter-seating": "Counter seats",
  "bar-seating": "Bar stools",
  "communal-table": "Shared table",
  "quick-bite": "Quick and easy",
  "no-minimum-spend": "No minimum spend",
  "walk-in": "Just walk in",
  quiet: "Usually quiet",
  "solo-mentioned": "Others go solo",
};

export function tagLabel(tag: SoloTag): string {
  return TAG_LABELS[tag];
}

export function formatDistance(
  metres: number | null | undefined,
): string | null {
  if (metres == null) return null;
  if (metres < 995) return `${Math.max(10, Math.round(metres / 10) * 10)} m`;
  if (metres < 9_950) return `${(metres / 1000).toFixed(1)} km`;
  return `${Math.round(metres / 1000)} km`;
}

function sentenceCase(value: string) {
  const s = value.replace(/[_-]+/g, " ").trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
