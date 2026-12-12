import { SOLO_TAGS, type SoloTag } from "./solo-tags";

export interface Classification {
  /** Solo tags found, in SOLO_TAGS order. */
  tags: SoloTag[];
  /** 0..1: how sure we are, from the number and strength of matches. */
  confidence: number;
  /** The phrases that matched, lower-cased, for signals.matched_phrases. */
  matchedPhrases: string[];
}

/** Turns free text (a tip, a Reddit comment) into solo-dining tags. See ADR 0002. */
export interface SoloClassifier {
  classify(text: string): Classification;
}

interface Rule {
  pattern: RegExp;
  /** How strongly a match implies the tag, 0..1. */
  weight: number;
  /** False for phrases that carry their own "no" (e.g. "no minimum spend"). */
  negatable?: boolean;
}

const EAT = String.raw`(?:sat|sit|sitting|seated|ate|eat|eating|dined|dine|dining)`;
const ALONE = String.raw`(?:alone|solo|by\s+myself|on\s+my\s+own)`;

// Strongest rule first within each tag: a weaker rule can't re-count the same text.
const RULES: Record<SoloTag, Rule[]> = {
  "counter-seating": [
    {
      pattern: new RegExp(
        String.raw`\b${EAT}\s+(?:${ALONE}\s+)?(?:up\s+)?at\s+the\s+(?:kitchen\s+|chef'?s\s+|front\s+|window\s+)?counter\b`,
      ),
      weight: 0.8,
    },
    { pattern: /\bcounter\s+(?:seats?|seating|stools?)\b/, weight: 0.8 },
    { pattern: /\bchef'?s\s+counter\b/, weight: 0.7 },
    { pattern: /\bwindow\s+(?:bench|counter|seats?|seating)\b/, weight: 0.6 },
  ],
  "bar-seating": [
    { pattern: /\bbar\s+(?:seats?|seating|stools?)\b/, weight: 0.8 },
    {
      pattern: new RegExp(
        String.raw`\b${EAT}\s+(?:${ALONE}\s+)?(?:up\s+)?at\s+the\s+bar\b`,
      ),
      weight: 0.7,
    },
    { pattern: /\bbar\s+dining\b/, weight: 0.7 },
  ],
  "communal-table": [
    {
      pattern: /\b(?:communal|shared)\s+(?:tables?|seating|bench(?:es)?)\b/,
      weight: 0.7,
    },
  ],
  "quick-bite": [
    {
      pattern: /\bquick\s+(?:bite|lunch|feed|meal|eat|dinner|breakfast)\b/,
      weight: 0.6,
    },
    {
      pattern:
        /\bin\s+and\s+out\s+in\s+(?:under\s+)?\d+\s*(?:min|mins|minutes)\b/,
      weight: 0.6,
    },
    { pattern: /\bgrab[-\s]and[-\s]go\b/, weight: 0.5 },
    { pattern: /\bhole[-\s]in[-\s]the[-\s]wall\b/, weight: 0.4 },
  ],
  "no-minimum-spend": [
    {
      pattern: /\bno\s+min(?:imum)?\.?\s+spend\b/,
      weight: 0.9,
      negatable: false,
    },
    {
      pattern:
        /\b(?:didn'?t|don'?t|doesn'?t)\s+have\s+a\s+min(?:imum)?\s+spend\b/,
      weight: 0.8,
      negatable: false,
    },
  ],
  "walk-in": [
    {
      // …but not a walk-in fridge, freezer or wardrobe.
      pattern:
        /\bwalk[-\s]?ins?\b(?!\s+(?:fridge|freezer|cooler|cool\s*room|closet|wardrobe|robe|pantry|shower))(?:\s+(?:only|welcome|friendly|ok|okay|fine))?/,
      weight: 0.8,
    },
    {
      pattern:
        /\b(?:didn'?t|don'?t|doesn'?t)\s+need\s+(?:a\s+)?(?:booking|reservation)\b/,
      weight: 0.7,
      negatable: false,
    },
    {
      pattern:
        /\bno\s+(?:bookings?|reservations?)\b(?:\s+(?:needed|required|necessary))?/,
      weight: 0.6,
      negatable: false,
    },
    { pattern: /\bwalked\s+(?:straight\s+|right\s+)?in\b/, weight: 0.5 },
  ],
  quiet: [
    {
      pattern:
        /\b(?:never|not)\s+(?:too\s+|that\s+|very\s+)?(?:busy|crowded|packed|loud|noisy)\b/,
      weight: 0.6,
      negatable: false,
    },
    {
      // "quiet" but not "quietly" or "quiet achiever".
      pattern:
        /\b(?:usually\s+|pretty\s+|very\s+|really\s+|always\s+|nice\s+and\s+)?quiet\b(?!\s+achiever)/,
      weight: 0.6,
    },
    {
      pattern: /\b(?:peaceful|calm|relaxed|relaxing)\b(?!\s+down)/,
      weight: 0.5,
    },
  ],
  "solo-mentioned": [
    {
      pattern: new RegExp(
        String.raw`\b(?:${EAT}|went|go|going|came|come|had\s+(?:lunch|dinner|breakfast|brunch))\s+${ALONE}`,
      ),
      weight: 0.9,
    },
    { pattern: /\bsolo[-\s]friendly\b/, weight: 0.9 },
    {
      pattern: /\bsolo\s+(?:diners?|dining|meal|lunch|dinner|visit)\b/,
      weight: 0.8,
    },
    { pattern: /\b(?:table|dinner|lunch)\s+for\s+one\b/, weight: 0.7 },
    { pattern: /\b(?:by\s+myself|on\s+my\s+own)\b/, weight: 0.4 },
  ],
};

const NEGATORS = new Set([
  "no", "not", "never", "without", "cannot",
  "don't", "dont", "doesn't", "didn't", "won't", "wouldn't", "isn't", "wasn't",
  "aren't", "weren't", "can't", "couldn't", "shouldn't",
]); // prettier-ignore

/** How many words before a match a negator can reach. */
const NEGATION_WINDOW = 3;

// Praise that looks negative ("can't recommend the bar seats enough"). Removed before
// looking for negators.
const POSITIVE_IDIOMS =
  /\b(?:can'?t|cannot|couldn'?t)\s+(?:recommend|fault|beat|praise)\b|\bnothing\s+beats\b|\bnot\s+(?:just|only)\b|\bno\s+one\b/g;

export class KeywordClassifier implements SoloClassifier {
  classify(text: string): Classification {
    const clauses = normalise(text).split(/[.!?;,:\n]+|\bbut\b/);
    const found = new Map<SoloTag, { phrases: string[]; weights: number[] }>();

    for (const tag of SOLO_TAGS) {
      const phrases: string[] = [];
      const weights: number[] = [];
      for (const clause of clauses) {
        const taken: [number, number][] = [];
        for (const rule of RULES[tag]) {
          for (const m of clause.matchAll(new RegExp(rule.pattern, "g"))) {
            const start = m.index;
            const end = start + m[0].length;
            if (taken.some(([s, e]) => start < e && end > s)) continue;
            if (rule.negatable !== false && negated(clause.slice(0, start)))
              continue;
            taken.push([start, end]);
            phrases.push(m[0].replace(/\s+/g, " ").trim());
            weights.push(rule.weight);
          }
        }
      }
      if (weights.length) found.set(tag, { phrases, weights });
    }

    const tags = [...found.keys()];
    const allWeights = [...found.values()].flatMap((f) => f.weights);
    const matchedPhrases = [
      ...new Set([...found.values()].flatMap((f) => f.phrases)),
    ];
    // Independent pieces of evidence: 1 − Π(1 − w).
    const confidence = allWeights.length
      ? 1 - allWeights.reduce((p, w) => p * (1 - w), 1)
      : 0;
    return { tags, confidence, matchedPhrases };
  }
}

function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‐-―−]/g, "-")
    .replace(/[‘’ʼ]/g, "'");
}

function negated(before: string): boolean {
  const words = before.replace(POSITIVE_IDIOMS, " ").match(/[a-z']+/g) ?? [];
  return words.slice(-NEGATION_WINDOW).some((w) => NEGATORS.has(w));
}
