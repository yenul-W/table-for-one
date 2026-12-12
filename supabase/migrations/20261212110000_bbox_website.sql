-- The map card links to a place's website, so venues_in_bbox returns it too. The
-- return type changes, which needs a drop and re-create.

drop function public.venues_in_bbox(
  double precision, double precision, double precision, double precision,
  public.solo_tag[], text, double precision, double precision, integer
);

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
  distance_m double precision,
  brand_wikidata text,
  website text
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
      end as distance_m,
      v.brand_wikidata,
      v.website
    from public.venues v
    left join public.venue_scores s on s.venue_id = v.id
    where v.location && st_makeenvelope(min_lng, min_lat, max_lng, max_lat, 4326)::geography
  )
  select id, name, amenity, suburb, cuisine, lng, lat, solo_score, tags, distance_m, brand_wikidata, website
  from in_box
  where required_tags <@ tags
  order by
    case when sort = 'distance' then distance_m end asc nulls last,
    solo_score desc nulls last,
    distance_m asc nulls last,
    name
  limit least(max_results, 500);
$$;

grant execute on function public.venues_in_bbox to anon, authenticated, service_role;
