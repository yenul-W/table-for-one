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

Repo created; no code yet. Node is not installed on this machine, so scaffolding is waiting
on that.

## Next steps

1. Install Node 24 LTS (the nodejs.org .pkg; no Homebrew here). Create free Supabase and Vercel
   accounts, a Reddit "script" app and a Cloudflare Turnstile site key.
2. Scaffold npm workspaces: `apps/web` (Next.js + TypeScript), `packages/core` (types,
   classifier, scoring, queries), `packages/ingest` (OSM and Reddit scripts).
3. Supabase schema (venues, signals, tips, scores), then OSM ingestion across Sydney.
4. Browse UI (map + list + venue page), Reddit signals, tips, then weekly scheduled ingestion.
