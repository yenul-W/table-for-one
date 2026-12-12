-- Tips (#6): the server stores the classifier's evidence on submit; publishing a tip
-- (status = 'published', e.g. in the table editor) turns it into a signal.

alter table public.tips
  add column detected_tags public.solo_tag[] not null default '{}',
  add column matched_phrases text[] not null default '{}',
  add column weight real not null default 0.3 check (weight > 0 and weight <= 1);

-- Keep a tip's signal in step with its status: published → upsert, anything else → remove.
-- Every tip comes from someone who ate there alone, so it always vouches for solo-mentioned.
create function public.sync_tip_signal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.signals where source = 'tip' and source_ref = old.id::text;
    return old;
  end if;

  if new.status = 'published' then
    insert into public.signals (venue_id, source, source_ref, tags, matched_phrases, weight, observed_at)
    values (
      new.venue_id,
      'tip',
      new.id::text,
      (
        select coalesce(array_agg(distinct t order by t), '{}')
        from unnest(new.tags || new.detected_tags || array['solo-mentioned']::public.solo_tag[]) as t
      ),
      new.matched_phrases,
      new.weight,
      new.created_at
    )
    on conflict (source, source_ref, venue_id) do update
      set tags = excluded.tags,
          matched_phrases = excluded.matched_phrases,
          weight = excluded.weight,
          observed_at = excluded.observed_at;
  else
    delete from public.signals where source = 'tip' and source_ref = new.id::text;
  end if;

  if new.status <> 'pending' and new.reviewed_at is null then
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;

revoke execute on function public.sync_tip_signal() from public, anon, authenticated;

create trigger tips_sync_signal
  before insert or update of status, tags, detected_tags, matched_phrases, weight
  on public.tips
  for each row execute function public.sync_tip_signal();

create trigger tips_remove_signal
  after delete on public.tips
  for each row execute function public.sync_tip_signal();
