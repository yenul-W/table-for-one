import type { SoloTag } from "./solo-tags";

// Mirrors the public.venue_scores view (supabase/migrations/…_init_schema.sql).
// Change both together.
const HALF_LIFE_MS = 365 * 86_400_000;

export interface WeightedSignal {
  weight: number;
  observedAt: Date | string;
}

/**
 * 0..1 solo score: each signal counts weight × 0.5^(age / 1 year), and the sum maps
 * through 1 − e^(−sum). Null when there's no evidence at all.
 */
export function soloScore(
  signals: WeightedSignal[],
  now: Date = new Date(),
): number | null {
  if (!signals.length) return null;
  const sum = signals.reduce((total, s) => {
    const age = now.getTime() - new Date(s.observedAt).getTime();
    return total + s.weight * Math.pow(0.5, age / HALF_LIFE_MS);
  }, 0);
  return 1 - Math.exp(-sum);
}

export function tagCounts(
  signals: { tags: SoloTag[] }[],
): Partial<Record<SoloTag, number>> {
  const counts: Partial<Record<SoloTag, number>> = {};
  for (const s of signals)
    for (const t of s.tags) counts[t] = (counts[t] ?? 0) + 1;
  return counts;
}
