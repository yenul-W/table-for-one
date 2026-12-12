import { describe, expect, it } from "vitest";
import { KeywordClassifier } from "./classifier";
import type { SoloTag } from "./solo-tags";

const classifier = new KeywordClassifier();
const tagsOf = (text: string) => classifier.classify(text).tags;

describe("KeywordClassifier: each tag", () => {
  const cases: [SoloTag, string[], string[]][] = [
    [
      "counter-seating",
      [
        "Sat at the counter and watched the chefs work.",
        "Grab a counter seat if you can.",
        "The chef's counter is perfect.",
        "Great window bench for people watching.",
      ],
      ["The counter staff were rude.", "Over the counter meds."],
    ],
    [
      "bar-seating",
      [
        "Ate at the bar, totally fine.",
        "There are bar stools along the wall.",
        "Bar seating is first come first served.",
        "Dined at the bar with a glass of wine.",
      ],
      [
        "The bar was crowded with after-work drinkers.",
        "Chocolate bar for dessert.",
      ],
    ],
    [
      "communal-table",
      [
        "Big communal table in the middle.",
        "We shared a long shared table with strangers.",
      ],
      ["Shared plates are the thing here."],
    ],
    [
      "quick-bite",
      [
        "Perfect for a quick lunch.",
        "In and out in 20 minutes.",
        "Grab and go style ramen.",
        "A tiny hole-in-the-wall dumpling place.",
      ],
      ["We had a quick chat with the owner."],
    ],
    [
      "no-minimum-spend",
      [
        "No minimum spend, even on Fridays.",
        "There's no min spend for one person.",
      ],
      ["There is a $50 minimum spend per person."],
    ],
    [
      "walk-in",
      [
        "Walk-ins only, so just turn up.",
        "Walk ins welcome at lunch.",
        "No bookings, we walked straight in.",
        "Didn't need a reservation on a Tuesday.",
      ],
      [
        "Bookings essential on weekends.",
        "Walk-in fridge was broken lol",
        "They keep it in the walk-in freezer.",
      ],
    ],
    [
      "quiet",
      [
        "Usually quiet in the mornings and afternoon.",
        "Nice and quiet on a weeknight.",
        "Never too busy at lunch.",
        "It's not busy after 2pm.",
        "Very peaceful spot by the window.",
        "A calm little cafe.",
      ],
      [
        "The waiter quietly topped up my water.",
        "A quiet achiever of a menu.",
        "Calm down, the queue moves fast.",
        "So busy we waited 40 minutes.",
      ],
    ],
    [
      "solo-mentioned",
      [
        "I ate alone and nobody blinked.",
        "Went solo on a Wednesday night.",
        "Had dinner by myself, felt very comfortable.",
        "Great spot for solo diners.",
        "Table for one, seated straight away.",
        "Very solo-friendly.",
      ],
      ["My partner and I loved it."],
    ],
  ];

  for (const [tag, positives, negatives] of cases) {
    describe(tag, () => {
      it.each(positives)("finds it in: %s", (text) => {
        expect(tagsOf(text)).toContain(tag);
      });
      it.each(negatives)("ignores: %s", (text) => {
        expect(tagsOf(text)).not.toContain(tag);
      });
    });
  }
});

describe("KeywordClassifier: negation", () => {
  it.each([
    ["No bar seating at all.", "bar-seating"],
    ["There are no counter seats.", "counter-seating"],
    ["They don't take walk-ins.", "walk-in"],
    ["No walk-ins on weekends.", "walk-in"],
    ["I wouldn't eat alone here.", "solo-mentioned"],
    ["Not solo-friendly at all.", "solo-mentioned"],
    ["Never quiet on a Friday.", "quiet"],
    ["It's not a quiet place.", "quiet"],
    ["Never a quick lunch, service is slow.", "quick-bite"],
  ] as const)("%s → no %s", (text, tag) => {
    expect(tagsOf(text)).not.toContain(tag);
  });

  it("only negates within the same clause", () => {
    expect(tagsOf("No booking needed, but no bar seats either.")).toEqual([
      "walk-in",
    ]);
    expect(tagsOf("Not cheap. But I sat at the counter and loved it.")).toEqual(
      ["counter-seating"],
    );
  });

  it.each([
    ["Nothing beats sitting at the counter here.", "counter-seating"],
    ["Can't recommend the bar seating enough.", "bar-seating"],
    ["Couldn't fault the counter seats.", "counter-seating"],
    ["Not just walk-ins, they take bookings too.", "walk-in"],
    ["No one cared that I was eating alone.", "solo-mentioned"],
    ["Nobody minded me eating alone.", "solo-mentioned"],
  ] as const)("treats praise idioms as positive: %s", (text, tag) => {
    expect(tagsOf(text)).toContain(tag);
  });

  it("does not let the phrase's own 'no' negate it", () => {
    expect(tagsOf("No minimum spend.")).toEqual(["no-minimum-spend"]);
  });
});

describe("KeywordClassifier: output", () => {
  it("returns tags in vocabulary order, once each, with the matched phrases", () => {
    const result = classifier.classify(
      "Went solo, sat at the counter. Walk-ins only! Sat at the counter again next week.",
    );
    expect(result.tags).toEqual([
      "counter-seating",
      "walk-in",
      "solo-mentioned",
    ]);
    expect(result.matchedPhrases).toEqual([
      "sat at the counter",
      "walk-ins only",
      "went solo",
    ]);
  });

  it("is case and punctuation insensitive", () => {
    expect(tagsOf("SAT AT THE COUNTER!!!")).toEqual(["counter-seating"]);
    expect(tagsOf("walk‑ins welcome")).toEqual(["walk-in"]); // non-breaking hyphen
  });

  it("gives more confidence to more and stronger evidence", () => {
    const weak = classifier.classify("I was on my own.").confidence;
    const strong = classifier.classify(
      "I ate alone at the counter.",
    ).confidence;
    const none = classifier.classify("Lovely pasta.");
    expect(none).toEqual({ tags: [], confidence: 0, matchedPhrases: [] });
    expect(weak).toBeGreaterThan(0);
    expect(strong).toBeGreaterThan(weak);
    expect(strong).toBeLessThanOrEqual(1);
  });

  it("handles empty and very long input", () => {
    expect(classifier.classify("").tags).toEqual([]);
    expect(
      classifier.classify("blah ".repeat(20_000) + "ate alone").tags,
    ).toEqual(["solo-mentioned"]);
  });
});
