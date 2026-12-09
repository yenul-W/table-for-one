-- New tables aren't granted to API roles automatically. The secret key (service_role)
-- is what the ingest scripts and the tip API route write with.
grant select, insert, update, delete on public.venues, public.signals, public.tips to service_role;
grant select on public.venue_scores to service_role;
grant execute on function public.venues_in_bbox to service_role;
