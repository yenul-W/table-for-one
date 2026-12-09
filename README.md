# Table for One

Find great places to eat solo in Sydney — counter seats, bar dining, quick-but-good, and
spots where nobody blinks at a table for one. Web first; iPhone/Android apps come later.

## Decisions

- **Platform:** web first (responsive site, PWA-capable). Native iOS/Android apps later, so keep
  the data/API layer separate from the UI and prefer TypeScript throughout (shareable with
  React Native/Expo).
- **Scope:** all of Sydney from day one.
- **Data sources:**
  1. Google Maps / Places API — the base list of venues (name, location, hours, photos, rating).
  2. Reddit, Facebook and other social media — mined for "solo-friendly" signals (counter
     seating, "went on my own", no-minimum, etc.) to enrich each venue.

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

1. Install Node (e.g. via `brew install node`) and scaffold the web app (proposed: Next.js +
   TypeScript).
2. Get a Google Maps Platform API key; prototype a Places search across Sydney suburbs.
3. Define the "solo-friendly" signal set and the venue data model.
4. Prototype the Reddit ingestion + classifier.
