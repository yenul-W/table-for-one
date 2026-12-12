// Loads food and drink venues across Sydney from OpenStreetMap into `venues`.
// Usage: npm run ingest:osm   (re-runs are idempotent; upserts on osm_type + osm_id)
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@table-for-one/core";
import { requireEnv } from "./env";
import {
  splitVenuesAndSuburbs,
  toVenueRow,
  type OsmElement,
  type VenueRow,
} from "./osm-venue";
import { queryOverpass } from "./overpass";

// OSM relation 5750005: Sydney, based on the ABS Significant Urban Area.
const SYDNEY_AREA_ID = 3600000000 + 5750005;
const AMENITIES = [
  "restaurant",
  "cafe",
  "fast_food",
  "food_court",
  "bar",
  "pub",
];
const BATCH_SIZE = 500;

// Venues first, then each suburb boundary (admin_level 9) followed by the ids of the
// venues inside it. Most venues lack addr:suburb, so boundaries supply the suburb.
const QUERY = `
[out:json][timeout:600];
area(${SYDNEY_AREA_ID})->.sydney;
(
  nwr["amenity"~"^(${AMENITIES.join("|")})$"]["name"](area.sydney);
  nwr["shop"="bakery"]["name"](area.sydney);
)->.venues;
.venues out center tags;
rel(area.sydney)["boundary"="administrative"]["admin_level"="9"];
map_to_area->.suburbs;
foreach.suburbs->.s(
  .s out tags;
  nwr.venues(area.s);
  out ids;
);
`;

async function main() {
  const db = createClient<Database>(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false } },
  );
  const seenAt = new Date().toISOString();

  console.log("Querying Overpass for Sydney venues…");
  const { elements } = await queryOverpass<{ elements: OsmElement[] }>(QUERY);

  const { venues, suburbOf } = splitVenuesAndSuburbs(elements);
  const rows: VenueRow[] = [];
  for (const el of venues) {
    const row = toVenueRow(el, seenAt, suburbOf.get(`${el.type}/${el.id}`));
    if (row) rows.push(row);
  }
  console.log(`OSM venues: ${venues.length}, usable: ${rows.length}`);

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const { error } = await db
      .from("venues")
      .upsert(batch, { onConflict: "osm_type,osm_id" });
    if (error) throw new Error(`Upsert failed at row ${i}: ${error.message}`);
    process.stdout.write(
      `\rUpserted ${Math.min(i + BATCH_SIZE, rows.length)}/${rows.length}`,
    );
  }
  console.log();

  const allVenues = () =>
    db.from("venues").select("id", { count: "exact", head: true });
  const total = await count(allVenues());
  const noSuburb = await count(allVenues().is("suburb", null));
  const stale = await count(allVenues().lt("last_seen_at", seenAt));
  console.log(`Venues in database: ${total}`);
  console.log(`Missing suburb: ${noSuburb} (${pct(noSuburb, total)})`);
  console.log(`Not seen in this run (gone from OSM?): ${stale}`);
}

async function count(
  query: PromiseLike<{
    count: number | null;
    error: { message: string } | null;
  }>,
): Promise<number> {
  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count ?? 0;
}

function pct(part: number, whole: number) {
  return whole ? `${Math.round((part / whole) * 100)}%` : "0%";
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
