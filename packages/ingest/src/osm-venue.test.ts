import { describe, expect, it } from "vitest";
import {
  splitVenuesAndSuburbs,
  toVenueRow,
  type OsmElement,
} from "./osm-venue";

const SEEN = "2026-12-09T00:00:00.000Z";

function node(
  tags: Record<string, string>,
  lat = -33.87,
  lon = 151.207,
): OsmElement {
  return { type: "node", id: 123, lat, lon, tags };
}

describe("toVenueRow", () => {
  it("maps a fully tagged node", () => {
    const row = toVenueRow(
      node({
        name: "Bar Copains",
        amenity: "restaurant",
        "addr:housenumber": "70",
        "addr:street": "Commonwealth Street",
        "addr:suburb": "Surry Hills",
        cuisine: "french;Wine Bar",
        opening_hours: "Tu-Sa 17:30-22:00",
        website: "https://barcopains.com.au",
      }),
      SEEN,
    );
    expect(row).toEqual({
      name: "Bar Copains",
      amenity: "restaurant",
      location: "SRID=4326;POINT(151.207 -33.87)",
      address: "70 Commonwealth Street",
      suburb: "Surry Hills",
      cuisine: ["french", "wine_bar"],
      opening_hours: "Tu-Sa 17:30-22:00",
      website: "https://barcopains.com.au",
      brand: null,
      brand_wikidata: null,
      osm_type: "node",
      osm_id: 123,
      last_seen_at: SEEN,
    });
  });

  it("keeps a chain's brand and Wikidata id", () => {
    const row = toVenueRow(
      node({
        name: "McDonald's Town Hall",
        amenity: "fast_food",
        brand: "McDonald's",
        "brand:wikidata": "Q38076",
      }),
      SEEN,
    );
    expect(row).toMatchObject({
      brand: "McDonald's",
      brand_wikidata: "Q38076",
    });
  });

  it("treats a bakery shop as a venue of type bakery", () => {
    const row = toVenueRow(
      node({ name: "Bourke Street Bakery", shop: "bakery" }),
      SEEN,
    );
    expect(row?.amenity).toBe("bakery");
  });

  it("prefers amenity when a place has both", () => {
    const row = toVenueRow(
      node({ name: "A", amenity: "cafe", shop: "bakery" }),
      SEEN,
    );
    expect(row?.amenity).toBe("cafe");
  });

  it("ignores other shops", () => {
    expect(toVenueRow(node({ name: "A", shop: "butcher" }), SEEN)).toBeNull();
  });

  it("ignores a malformed brand:wikidata", () => {
    const row = toVenueRow(
      node({ name: "A", amenity: "cafe", "brand:wikidata": "McDonald's" }),
      SEEN,
    );
    expect(row?.brand_wikidata).toBeNull();
  });

  it("uses the centre of ways and relations", () => {
    const row = toVenueRow(
      {
        type: "way",
        id: 9,
        center: { lat: -33.9, lon: 151.1 },
        tags: { name: "Food Court", amenity: "food_court" },
      },
      SEEN,
    );
    expect(row?.location).toBe("SRID=4326;POINT(151.1 -33.9)");
    expect(row?.osm_type).toBe("way");
  });

  it("leaves missing optional fields null or empty", () => {
    const row = toVenueRow(node({ name: "Kiosk", amenity: "cafe" }), SEEN);
    expect(row).toMatchObject({
      address: null,
      suburb: null,
      cuisine: [],
      opening_hours: null,
      website: null,
    });
  });

  it("falls back to addr:city for the suburb", () => {
    const row = toVenueRow(
      node({ name: "A", amenity: "cafe", "addr:city": "Newtown" }),
      SEEN,
    );
    expect(row?.suburb).toBe("Newtown");
  });

  it("needs a street for an address, and prefixes the unit", () => {
    expect(
      toVenueRow(
        node({ name: "A", amenity: "cafe", "addr:housenumber": "5" }),
        SEEN,
      )?.address,
    ).toBeNull();
    expect(
      toVenueRow(
        node({
          name: "A",
          amenity: "cafe",
          "addr:unit": "3",
          "addr:housenumber": "12",
          "addr:street": "King Street",
        }),
        SEEN,
      )?.address,
    ).toBe("3/12 King Street");
  });

  it("normalises websites", () => {
    const site = (tags: Record<string, string>) =>
      toVenueRow(node({ name: "A", amenity: "cafe", ...tags }), SEEN)?.website;
    expect(site({ website: "example.com" })).toBe("https://example.com");
    expect(site({ "contact:website": "http://example.com" })).toBe(
      "http://example.com",
    );
    expect(site({ website: "  " })).toBeNull();
  });

  it("cleans up cuisine lists", () => {
    const row = toVenueRow(
      node({
        name: "A",
        amenity: "restaurant",
        cuisine: " Thai ; thai;;Noodle Bar,ramen",
      }),
      SEEN,
    );
    expect(row?.cuisine).toEqual(["thai", "noodle_bar", "ramen"]);
  });

  it("skips elements without a name, amenity or location", () => {
    expect(toVenueRow(node({ amenity: "cafe" }), SEEN)).toBeNull();
    expect(toVenueRow(node({ name: "  ", amenity: "cafe" }), SEEN)).toBeNull();
    expect(toVenueRow(node({ name: "A" }), SEEN)).toBeNull();
    expect(
      toVenueRow(
        { type: "way", id: 1, tags: { name: "A", amenity: "cafe" } },
        SEEN,
      ),
    ).toBeNull();
  });
});

describe("toVenueRow with a boundary suburb", () => {
  it("prefers the boundary suburb over address tags", () => {
    const row = toVenueRow(
      node({ name: "A", amenity: "cafe", "addr:city": "Sydney" }),
      SEEN,
      "Surry Hills",
    );
    expect(row?.suburb).toBe("Surry Hills");
  });
});

describe("splitVenuesAndSuburbs", () => {
  const venue = (type: OsmElement["type"], id: number): OsmElement => ({
    type,
    id,
    lat: -33.8,
    lon: 151.2,
    tags: { name: `V${id}`, amenity: "cafe" },
  });
  const area = (name: string): OsmElement => ({
    type: "area",
    id: 1,
    tags: { name },
  });
  const ref = (type: OsmElement["type"], id: number): OsmElement => ({
    type,
    id,
  });

  it("separates venues from the per-suburb id listings", () => {
    const { venues, suburbOf } = splitVenuesAndSuburbs([
      venue("node", 1),
      venue("way", 2),
      venue("node", 3),
      area("Newtown"),
      ref("node", 1),
      ref("way", 2),
      area("Enmore"),
      ref("node", 3),
    ]);
    expect(venues.map((v) => v.id)).toEqual([1, 2, 3]);
    expect(suburbOf.get("node/1")).toBe("Newtown");
    expect(suburbOf.get("way/2")).toBe("Newtown");
    expect(suburbOf.get("node/3")).toBe("Enmore");
  });

  it("keeps the first suburb when boundaries overlap, and skips unnamed areas", () => {
    const { suburbOf } = splitVenuesAndSuburbs([
      venue("node", 1),
      venue("node", 2),
      area("Newtown"),
      ref("node", 1),
      area("Enmore"),
      ref("node", 1),
      { type: "area", id: 2, tags: {} },
      ref("node", 2),
    ]);
    expect(suburbOf.get("node/1")).toBe("Newtown");
    expect(suburbOf.has("node/2")).toBe(false);
  });
});
