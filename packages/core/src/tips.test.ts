import { describe, expect, it } from "vitest";
import { KeywordClassifier } from "./classifier";
import { TIP_MAX, TIP_MIN, tipEvidence, validateTip } from "./tips";

const VENUE = "d650ec58-0992-473d-8008-803e7e396496";

describe("validateTip", () => {
  it("accepts a reasonable tip and tidies it", () => {
    expect(
      validateTip({
        venueId: VENUE,
        body: "  Sat at the counter,\n\n\n nobody rushed me.  ",
        tags: ["counter-seating", "walk-in", "counter-seating"],
      }),
    ).toEqual({
      ok: true,
      tip: {
        venueId: VENUE,
        body: "Sat at the counter,\n\nnobody rushed me.",
        tags: ["counter-seating", "walk-in"],
      },
    });
  });

  it("needs a few words", () => {
    const r = validateTip({ venueId: VENUE, body: "nice", tags: [] });
    expect(r).toEqual({
      ok: false,
      field: "body",
      error: expect.stringContaining(`${TIP_MIN}`),
    });
  });

  it(`caps tips at ${TIP_MAX} characters`, () => {
    const r = validateTip({
      venueId: VENUE,
      body: "a".repeat(TIP_MAX + 1),
      tags: [],
    });
    expect(r).toMatchObject({ ok: false, field: "body" });
    expect(
      validateTip({ venueId: VENUE, body: "a".repeat(TIP_MAX), tags: [] }).ok,
    ).toBe(true);
  });

  it("drops unknown tags and the implied solo tag", () => {
    const r = validateTip({
      venueId: VENUE,
      body: "Good spot for one person.",
      tags: ["romantic", "bar-seating", "solo-mentioned"],
    });
    expect(r).toMatchObject({ ok: true, tip: { tags: ["bar-seating"] } });
  });

  it("rejects a malformed venue id", () => {
    expect(
      validateTip({ venueId: "nope", body: "Lovely counter seats.", tags: [] }),
    ).toMatchObject({
      ok: false,
      field: "venue",
    });
  });
});

describe("tipEvidence", () => {
  const classifier = new KeywordClassifier();

  it("adds what the text says to what was ticked, plus solo", () => {
    const e = tipEvidence(
      { body: "Walk-ins only, quick lunch.", tags: ["counter-seating"] },
      classifier,
    );
    expect(e.tags).toEqual([
      "counter-seating",
      "quick-bite",
      "walk-in",
      "solo-mentioned",
    ]);
    expect(e.detectedTags).toEqual(["quick-bite", "walk-in"]);
    expect(e.matchedPhrases).toEqual(["quick lunch", "walk-ins only"]);
  });

  it("weights ticked boxes fully and plain text by the classifier's confidence", () => {
    expect(
      tipEvidence({ body: "Lovely place.", tags: ["bar-seating"] }, classifier)
        .weight,
    ).toBe(1);
    const textOnly = tipEvidence(
      { body: "Walk-ins only.", tags: [] },
      classifier,
    ).weight;
    expect(textOnly).toBeCloseTo(0.8);
  });

  it("still counts a tip with no features as a little solo evidence", () => {
    const e = tipEvidence(
      { body: "Lovely pasta, staff were kind.", tags: [] },
      classifier,
    );
    expect(e.tags).toEqual(["solo-mentioned"]);
    expect(e.weight).toBe(0.3);
  });
});
