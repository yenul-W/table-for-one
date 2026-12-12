-- "Usually quiet": a solo-friendly feature introverts care about. Kept in its own
-- migration because a new enum value can't be used in the transaction that adds it.
alter type public.solo_tag add value if not exists 'quiet' before 'solo-mentioned';
