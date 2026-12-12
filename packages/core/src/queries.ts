import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import type { SoloTag } from "./solo-tags";
import type { VenueQuery } from "./venue-query";

export type Db = SupabaseClient<Database>;

type Functions = Database["public"]["Functions"];
type Tables = Database["public"]["Tables"];

export type VenueSummary = Functions["venues_in_bbox"]["Returns"][number];
export type SuburbMatch = Functions["search_suburbs"]["Returns"][number];

export interface VenueDetail {
  venue: Omit<Tables["venues"]["Row"], "location">;
  soloScore: number | null;
  tagCounts: Partial<Record<SoloTag, number>>;
  signals: Pick<
    Tables["signals"]["Row"],
    "source" | "source_ref" | "tags" | "observed_at"
  >[];
  tips: Pick<Tables["tips"]["Row"], "id" | "body" | "tags" | "created_at">[];
}

/** A read-only client using the publishable key; RLS limits it to public data. */
export function createPublicClient(url: string, publishableKey: string): Db {
  return createClient<Database>(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function findVenues(
  db: Db,
  query: VenueQuery,
): Promise<VenueSummary[]> {
  const { bbox, tags, sort, near } = query;
  const { data, error } = await db.rpc("venues_in_bbox", {
    min_lng: bbox.minLng,
    min_lat: bbox.minLat,
    max_lng: bbox.maxLng,
    max_lat: bbox.maxLat,
    required_tags: tags,
    sort,
    near_lng: near?.lng,
    near_lat: near?.lat,
  });
  if (error) throw new Error(`findVenues: ${error.message}`);
  return data;
}

export async function searchSuburbs(db: Db, q: string): Promise<SuburbMatch[]> {
  if (q.trim().length < 2) return [];
  const { data, error } = await db.rpc("search_suburbs", { q });
  if (error) throw new Error(`searchSuburbs: ${error.message}`);
  return data;
}

const VENUE_COLUMNS =
  "id, name, amenity, address, suburb, cuisine, opening_hours, website, lng, lat, osm_type, osm_id, google_place_id, brand, brand_wikidata, created_at, last_seen_at";

export async function getVenue(
  db: Db,
  id: string,
): Promise<VenueDetail | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const [venue, score, signals, tips] = await Promise.all([
    db.from("venues").select(VENUE_COLUMNS).eq("id", id).maybeSingle(),
    db
      .from("venue_scores")
      .select("solo_score, tag_counts")
      .eq("venue_id", id)
      .maybeSingle(),
    db
      .from("signals")
      .select("source, source_ref, tags, observed_at")
      .eq("venue_id", id)
      .order("observed_at", { ascending: false })
      .limit(20),
    db
      .from("tips")
      .select("id, body, tags, created_at")
      .eq("venue_id", id)
      // RLS already hides unpublished tips from the publishable key; this also
      // keeps them hidden if a secret-key client is ever passed in.
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  for (const r of [venue, score, signals, tips]) {
    if (r.error) throw new Error(`getVenue: ${r.error.message}`);
  }
  if (!venue.data) return null;

  return {
    venue: venue.data,
    soloScore: score.data?.solo_score ?? null,
    tagCounts: (score.data?.tag_counts ?? {}) as VenueDetail["tagCounts"],
    signals: signals.data ?? [],
    tips: tips.data ?? [],
  };
}
