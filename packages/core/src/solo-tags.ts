/** Signals that make a venue easy to eat at alone. */
export const SOLO_TAGS = [
  "counter-seating",
  "bar-seating",
  "communal-table",
  "quick-bite",
  "no-minimum-spend",
  "walk-in",
  "quiet",
  "solo-mentioned",
] as const;

export type SoloTag = (typeof SOLO_TAGS)[number];

export function isSoloTag(value: string): value is SoloTag {
  return (SOLO_TAGS as readonly string[]).includes(value);
}
