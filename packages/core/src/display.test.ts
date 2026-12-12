import { describe, expect, it } from "vitest";
import { amenityLabel, formatDistance, stools, tagLabel } from "./display";

describe("stools", () => {
  it("maps a 0..1 solo score to 0..5 stools", () => {
    expect(stools(null)).toBe(0);
    expect(stools(0)).toBe(0);
    expect(stools(0.05)).toBe(1);
    expect(stools(0.5)).toBe(3);
    expect(stools(0.713)).toBe(4);
    expect(stools(0.99)).toBe(5);
    expect(stools(1)).toBe(5);
  });
});

describe("labels", () => {
  it("labels amenities and tags for people", () => {
    expect(amenityLabel("fast_food")).toBe("Fast food");
    expect(amenityLabel("food_court")).toBe("Food court");
    expect(amenityLabel("brewery")).toBe("Brewery");
    expect(tagLabel("counter-seating")).toBe("Counter seats");
    expect(tagLabel("walk-in")).toBe("Just walk in");
    expect(tagLabel("solo-mentioned")).toBe("Others go solo");
    expect(tagLabel("no-minimum-spend")).toBe("No minimum spend");
  });
});

describe("formatDistance", () => {
  it("uses metres up close and km further out", () => {
    expect(formatDistance(null)).toBeNull();
    expect(formatDistance(46.2)).toBe("50 m");
    expect(formatDistance(251)).toBe("250 m");
    expect(formatDistance(999)).toBe("1.0 km");
    expect(formatDistance(12_345)).toBe("12 km");
  });
});
