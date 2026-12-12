CLI scripts that load data into Supabase. They read secrets from the repo-root `.env.local`
locally, and from real env vars in CI.

| Script               | What it does                                                                                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run ingest:osm` | Upserts every named restaurant, cafe, fast-food, food-court, bar, pub and bakery inside OSM relation 5750005 (Sydney) into `venues`, with suburbs from OSM boundaries. Takes ~4–5 min; safe to re-run. |

The public Overpass server is often busy; the script retries with exponential backoff.
Set `OVERPASS_URL` to use another Overpass instance.
