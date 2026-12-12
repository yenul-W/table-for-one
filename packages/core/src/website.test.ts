import { describe, expect, it } from "vitest";
import { venueWebsite } from "./website";

const MCDONALDS = "Q38076";

describe("venueWebsite", () => {
  it("uses the place's own site, labelled without the scheme or www", () => {
    expect(
      venueWebsite({
        website: "https://www.example.com.au/menu/",
        brand_wikidata: null,
      }),
    ).toEqual({
      url: "https://www.example.com.au/menu/",
      label: "example.com.au/menu",
      chainName: null,
    });
  });

  it("prefers a branch's own site over its chain's", () => {
    expect(
      venueWebsite({
        website: "https://mcdonalds.com.au/location/town-hall",
        brand_wikidata: MCDONALDS,
      })?.chainName,
    ).toBeNull();
  });

  it("falls back to the chain's main site and names the chain", () => {
    expect(venueWebsite({ website: null, brand_wikidata: MCDONALDS })).toEqual({
      url: "https://mcdonalds.com.au/",
      label: "mcdonalds.com.au",
      chainName: "McDonald's",
    });
  });

  it("returns null when neither the place nor a chain has a site", () => {
    expect(venueWebsite({ website: null, brand_wikidata: null })).toBeNull();
    expect(venueWebsite({ website: null, brand_wikidata: "Q1" })).toBeNull();
  });
});
