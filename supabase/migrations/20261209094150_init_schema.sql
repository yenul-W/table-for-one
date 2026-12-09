-- Venues (from OpenStreetMap, see ADR 0001), solo-friendly signals, and user tips.

create extension if not exists postgis with schema extensions;

-- Keep in sync with SOLO_TAGS in packages/core/src/solo-tags.ts (a type test checks this).
create type public.solo_tag as enum (
  'counter-seating',
  'bar-seating',
  'communal-table',
  'quick-bite',
  'no-minimum-spend',
  'walk-in',
  'solo-mentioned'
);

create table public.venues (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amenity text not null,
  location extensions.geography(Point, 4326) not null,
  address text,
  suburb text,
  cuisine text[] not null default '{}',
  opening_hours text,
  website text,
  osm_type text not null check (osm_type in ('node', 'way', 'relation')),
  osm_id bigint not null,
  google_place_id text unique,
  created_at timestamptz not null default now(),
  -- Set on every ingest upsert, so venues that drop out of OSM can be found later.
  last_seen_at timestamptz not null default now(),
  unique (osm_type, osm_id)
);

create index venues_location_idx on public.venues using gist (location);

create table public.signals (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues (id) on delete cascade,
  source text not null check (source in ('reddit', 'tip')),
  -- Reddit permalink or tip id. Never the full source text (Reddit terms).
  source_ref text not null,
  tags public.solo_tag[] not null default '{}',
  matched_phrases text[] not null default '{}',
  weight real not null default 1 check (weight > 0 and weight <= 1),
  observed_at timestamptz not null,
  created_at timestamptz not null default now(),
  unique (source, source_ref, venue_id)
);

create index signals_venue_id_idx on public.signals (venue_id);

create table public.tips (
  id uuid primary key default gen_random_uuid(),
  venue_id uuid not null references public.venues (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  tags public.solo_tag[] not null default '{}',
  status text not null default 'pending' check (status in ('pending', 'published', 'hidden')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create index tips_venue_id_idx on public.tips (venue_id) where status = 'published';

-- Row level security: the public can read venues, signals and published tips.
-- Nobody writes with the publishable key: ingest scripts and the tip API route
-- (which verifies Turnstile first) use the secret key, which bypasses RLS.
alter table public.venues enable row level security;
alter table public.signals enable row level security;
alter table public.tips enable row level security;

create policy "venues are public" on public.venues for select to anon, authenticated using (true);
create policy "signals are public" on public.signals for select to anon, authenticated using (true);
create policy "published tips are public" on public.tips
  for select to anon, authenticated using (status = 'published');

grant select on public.venues, public.signals, public.tips to anon, authenticated;

-- Solo score: each signal counts weight × 0.5^(age / 1 year), and the sum maps to 0..1
-- via 1 − e^(−sum). Mirror any change in packages/core's score aggregation.
create view public.venue_scores with (security_invoker = true) as
with weighted as (
  select
    venue_id,
    weight * power(0.5, extract(epoch from now() - observed_at) / (365 * 86400)) as w
  from public.signals
),
tag_counts as (
  select venue_id, jsonb_object_agg(tag, n) as tag_counts
  from (
    select s.venue_id, tag, count(*) as n
    from public.signals s
    cross join lateral unnest(s.tags) as tag
    group by s.venue_id, tag
  ) t
  group by venue_id
)
select
  w.venue_id,
  1 - exp(-sum(w.w)) as solo_score,
  count(*) as signal_count,
  coalesce(tc.tag_counts, '{}'::jsonb) as tag_counts
from weighted w
left join tag_counts tc using (venue_id)
group by w.venue_id, tc.tag_counts;

grant select on public.venue_scores to anon, authenticated;

-- Map/list query: venues inside a bounding box, optionally requiring tags,
-- sorted by solo score, or by distance from (near_lng, near_lat).
create function public.venues_in_bbox(
  min_lng double precision,
  min_lat double precision,
  max_lng double precision,
  max_lat double precision,
  required_tags public.solo_tag[] default '{}',
  sort text default 'score',
  near_lng double precision default null,
  near_lat double precision default null,
  max_results integer default 200
)
returns table (
  id uuid,
  name text,
  amenity text,
  suburb text,
  cuisine text[],
  lng double precision,
  lat double precision,
  solo_score double precision,
  tags public.solo_tag[],
  distance_m double precision
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  with in_box as (
    select
      v.id,
      v.name,
      v.amenity,
      v.suburb,
      v.cuisine,
      v.location,
      s.solo_score,
      coalesce(
        array(select jsonb_object_keys(s.tag_counts))::public.solo_tag[],
        '{}'
      ) as tags,
      case
        when near_lng is not null and near_lat is not null
          then st_distance(v.location, st_point(near_lng, near_lat, 4326)::geography)
      end as distance_m
    from public.venues v
    left join public.venue_scores s on s.venue_id = v.id
    where v.location && st_makeenvelope(min_lng, min_lat, max_lng, max_lat, 4326)::geography
  )
  select
    id,
    name,
    amenity,
    suburb,
    cuisine,
    st_x(location::geometry) as lng,
    st_y(location::geometry) as lat,
    solo_score,
    tags,
    distance_m
  from in_box
  where required_tags <@ tags
  order by
    case when sort = 'distance' then distance_m end asc nulls last,
    solo_score desc nulls last,
    name
  limit least(max_results, 500);
$$;

grant execute on function public.venues_in_bbox to anon, authenticated;
