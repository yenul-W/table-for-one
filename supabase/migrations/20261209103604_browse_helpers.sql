-- Helpers for the browse UI (#5).

-- Plain coordinates, so clients don't have to decode PostGIS values.
alter table public.venues
  add column lng double precision generated always as (extensions.st_x(location::extensions.geometry)) stored,
  add column lat double precision generated always as (extensions.st_y(location::extensions.geometry)) stored;

-- Suburb search: name prefix match, busiest suburbs first, with a box to zoom the map to.
create function public.search_suburbs(q text, max_results integer default 8)
returns table (
  suburb text,
  venue_count bigint,
  min_lng double precision,
  min_lat double precision,
  max_lng double precision,
  max_lat double precision
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    v.suburb,
    count(*) as venue_count,
    min(v.lng), min(v.lat), max(v.lng), max(v.lat)
  from public.venues v
  where v.suburb ilike replace(replace(trim(q), '%', ''), '_', '\_') || '%'
    and length(trim(q)) >= 2
  group by v.suburb
  order by count(*) desc, v.suburb
  limit least(max_results, 20);
$$;

grant execute on function public.search_suburbs to anon, authenticated, service_role;

-- Default sort: solo score first, then distance from (near_lng, near_lat) when given.
-- With few signals so far, a score-only sort would otherwise fall back to A–Z.
create or replace function public.venues_in_bbox(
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
      v.lng,
      v.lat,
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
  select id, name, amenity, suburb, cuisine, lng, lat, solo_score, tags, distance_m
  from in_box
  where required_tags <@ tags
  order by
    case when sort = 'distance' then distance_m end asc nulls last,
    solo_score desc nulls last,
    distance_m asc nulls last,
    name
  limit least(max_results, 500);
$$;
