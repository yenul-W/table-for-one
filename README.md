# Table for One

Find great places to eat solo in Sydney — counter seats, bar dining, quick-but-good, and
spots where nobody blinks at a table for one. Web first; iPhone/Android apps come later.

## Decisions

- **Platform:** web first (responsive site, PWA-capable). Native iOS/Android apps later, so keep
  the data/API layer separate from the UI and prefer TypeScript throughout (shareable with
  React Native/Expo).
- **Scope:** all of Sydney from day one.
- **Cost:** v1 runs free — Vercel Hobby, Supabase Free (Postgres + PostGIS), OpenStreetMap.
- **Data sources:**
  1. OpenStreetMap — the v1 base list of venues ([ADR 0001](docs/adr/0001-osm-first-venue-source.md)).
     Google Places comes later for photos, ratings and hours.
  2. Reddit (r/sydney, r/SydneyEats) and user-submitted tips — mined for "solo-friendly" signals
     (counter seating, "went on my own", no-minimum, etc.) to enrich each venue. Keyword rules
     first, LLM later ([ADR 0002](docs/adr/0002-keyword-classifier-first.md)). Facebook and
     other social media later, within their terms.

## Data source constraints (to design around)

- **Google Places:** terms limit caching and storing content. Store `place_id` and refresh the
  rest via the API; keep our own derived fields (solo-friendliness score, tags) separately.
- **Reddit:** use the official API (e.g. r/sydney, r/SydneyEats) within its rate limits and terms.
- **Facebook:** no general public search API, and scraping breaks its terms and is actively
  blocked. Realistic routes: public Pages via the Graph API, or user submissions. Same caution
  applies to Instagram/TikTok.
- Derived "solo-friendly" signals can come from an LLM classifier over review/post text, with
  the source text kept only as the terms allow.

## Status

v1 is live at <https://table-for-one.vercel.app>:

- ~9,700 Sydney venues from OpenStreetMap on a map and list, with suburb search, near me and
  solo-friendly filters; venue pages with readable hours.
- Tips: anyone can share one (Turnstile-protected); published tips become solo ratings
  (stools and tags) via a database trigger. Moderate in Supabase → Table Editor → `tips`.
- Logos and taglines for Sydney's 20 most common chains.
- Venues refresh weekly (GitHub Actions, `.github/workflows/ingest.yml`); a failed run opens
  an issue. Installable on phones (web manifest).
- Reddit signals are on hold until Reddit API access is granted (#7, #8).

## Working on it

```
npm install
npm run dev            # http://localhost:3000 (reads the repo-root .env.local)
npm test               # Vitest
npm run ingest:osm     # re-import venues (~4 min)
npm run db:push        # apply supabase/migrations to the linked project
npm run db:types       # regenerate packages/core/src/database.types.ts
```

## Next steps

1. Reddit signals once API access is approved (#7, #8).
2. Google Places for photos and to fill gaps OSM misses (e.g. Ester, Chippendale).
3. More chains, and bakeries (`shop=bakery`) as quick solo stops.
4. An admin page for approving tips, and instant page refresh on publish.
