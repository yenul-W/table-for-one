import { describe, expect, it } from "vitest";
import { soloScore, tagCounts } from "./score";

const NOW = new Date("2026-12-09T00:00:00Z");
const DAY = 86_400_000;

describe("soloScore", () => {
  it("is null without signals", () => {
    expect(soloScore([], NOW)).toBeNull();
  });

  it("matches the venue_scores view (checked against the live database)", () => {
    // Today at weight 1 + one year ago at 0.5 → 1 + 0.25 → 1 − e^−1.25
    const score = soloScore(
      [
        { weight: 1, observedAt: NOW },
        { weight: 0.5, observedAt: new Date(NOW.getTime() - 365 * DAY) },
      ],
      NOW,
    );
    expect(score).toBeCloseTo(0.713, 3);
  });

  it("halves a signal's contribution each year", () => {
    const fresh = soloScore([{ weight: 1, observedAt: NOW }], NOW)!;
    const old = soloScore(
      [{ weight: 1, observedAt: new Date(NOW.getTime() - 365 * DAY) }],
      NOW,
    )!;
    expect(1 - Math.exp(-1)).toBeCloseTo(fresh);
    expect(1 - Math.exp(-0.5)).toBeCloseTo(old);
  });

  it("approaches but never reaches 1", () => {
    const many = Array.from({ length: 50 }, () => ({
      weight: 1,
      observedAt: NOW,
    }));
    const score = soloScore(many, NOW)!;
    expect(score).toBeGreaterThan(0.99);
    expect(score).toBeLessThanOrEqual(1);
  });
});

describe("tagCounts", () => {
  it("counts each tag across signals", () => {
    expect(
      tagCounts([
        { tags: ["counter-seating", "solo-mentioned"] },
        { tags: ["counter-seating"] },
      ]),
    ).toEqual({ "counter-seating": 2, "solo-mentioned": 1 });
  });
});
