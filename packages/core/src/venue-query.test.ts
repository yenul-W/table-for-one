import { describe, expect, it } from "vitest";
import {
  parseVenueQuery,
  venueQueryToParams,
  type VenueQuery,
} from "./venue-query";

const CBD = "151.2,-33.88,151.215,-33.86";

function parse(query: string) {
  return parseVenueQuery(new URLSearchParams(query));
}

describe("parseVenueQuery", () => {
  it("parses a full query", () => {
    expect(
      parse(
        `bbox=${CBD}&tags=counter-seating,walk-in&sort=distance&near=151.207,-33.873`,
      ),
    ).toEqual({
      ok: true,
      query: {
        bbox: {
          minLng: 151.2,
          minLat: -33.88,
          maxLng: 151.215,
          maxLat: -33.86,
        },
        tags: ["counter-seating", "walk-in"],
        sort: "distance",
        near: { lng: 151.207, lat: -33.873 },
      },
    });
  });

  it("defaults to score sort, no tags and no near point", () => {
    expect(parse(`bbox=${CBD}`)).toMatchObject({
      ok: true,
      query: { tags: [], sort: "score", near: undefined },
    });
  });

  it("requires a valid bbox", () => {
    expect(parse("")).toEqual({ ok: false, error: "bbox is required" });
    expect(parse("bbox=1,2,3")).toMatchObject({ ok: false });
    expect(parse("bbox=a,b,c,d")).toMatchObject({ ok: false });
    expect(parse("bbox=151.3,-33.88,151.2,-33.86")).toMatchObject({
      ok: false,
    });
    expect(parse("bbox=151.2,-95,151.3,-33")).toMatchObject({ ok: false });
  });

  it("rejects boxes bigger than greater Sydney", () => {
    expect(parse("bbox=150,-35,152,-33")).toEqual({
      ok: false,
      error: "bbox is too large; zoom in",
    });
  });

  it("rejects unknown tags and sorts", () => {
    expect(parse(`bbox=${CBD}&tags=romantic`)).toEqual({
      ok: false,
      error: "unknown tag: romantic",
    });
    expect(parse(`bbox=${CBD}&sort=price`)).toMatchObject({ ok: false });
  });

  it("ignores a malformed near point", () => {
    expect(parse(`bbox=${CBD}&near=oops`)).toMatchObject({
      ok: true,
      query: { near: undefined },
    });
  });
});

describe("venueQueryToParams", () => {
  it("round-trips through parseVenueQuery", () => {
    const query: VenueQuery = {
      bbox: { minLng: 151.2, minLat: -33.88, maxLng: 151.215, maxLat: -33.86 },
      tags: ["bar-seating"],
      sort: "score",
      near: { lng: 151.207, lat: -33.873 },
    };
    expect(parseVenueQuery(venueQueryToParams(query))).toEqual({
      ok: true,
      query,
    });
  });

  it("rounds coordinates so cache keys stay stable", () => {
    const params = venueQueryToParams({
      bbox: {
        minLng: 151.200001234,
        minLat: -33.88,
        maxLng: 151.215,
        maxLat: -33.86,
      },
      tags: [],
      sort: "score",
    });
    expect(params.get("bbox")).toBe("151.20000,-33.88000,151.21500,-33.86000");
    expect(params.has("tags")).toBe(false);
  });
});
