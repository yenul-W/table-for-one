import type { SoloClassifier } from "./classifier";
import { isSoloTag, SOLO_TAGS, type SoloTag } from "./solo-tags";

export const TIP_MIN = 10;
export const TIP_MAX = 500; // matches the tips.body check constraint

export interface TipInput {
  venueId: string;
  body: string;
  tags: string[];
}

export interface Tip {
  venueId: string;
  body: string;
  /** Ticked by the person; never includes solo-mentioned (every tip implies it). */
  tags: SoloTag[];
}

export type TipValidation =
  | { ok: true; tip: Tip }
  | { ok: false; field: "venue" | "body"; error: string };

export function validateTip(input: TipInput): TipValidation {
  if (!/^[0-9a-f-]{36}$/i.test(input.venueId))
    return {
      ok: false,
      field: "venue",
      error: "That place couldn't be found.",
    };

  const body = input.body
    .trim()
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
  if (body.length < TIP_MIN)
    return {
      ok: false,
      field: "body",
      error: `Add a few words about your visit (at least ${TIP_MIN} characters).`,
    };
  if (body.length > TIP_MAX)
    return {
      ok: false,
      field: "body",
      error: `Keep it under ${TIP_MAX} characters.`,
    };

  const tags = SOLO_TAGS.filter(
    (t) => t !== "solo-mentioned" && input.tags.includes(t) && isSoloTag(t),
  );
  return { ok: true, tip: { venueId: input.venueId, body, tags } };
}

export interface TipEvidence {
  /** Everything the published tip vouches for, in SOLO_TAGS order. */
  tags: SoloTag[];
  /** Tags found in the text by the classifier. */
  detectedTags: SoloTag[];
  matchedPhrases: string[];
  /** 0..1 weight of the signal this tip becomes. */
  weight: number;
}

// Someone who ate there alone said so, even if they named no features.
const BASELINE_WEIGHT = 0.3;

export function tipEvidence(
  tip: Pick<Tip, "body" | "tags">,
  classifier: SoloClassifier,
): TipEvidence {
  const result = classifier.classify(tip.body);
  const all = new Set<SoloTag>([...tip.tags, ...result.tags, "solo-mentioned"]);
  const weight = tip.tags.length
    ? 1
    : Math.max(BASELINE_WEIGHT, result.confidence);
  return {
    tags: SOLO_TAGS.filter((t) => all.has(t)),
    detectedTags: result.tags,
    matchedPhrases: result.matchedPhrases,
    weight: Math.round(weight * 1000) / 1000,
  };
}
