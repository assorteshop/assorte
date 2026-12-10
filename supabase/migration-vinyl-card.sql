-- Vinyl product card (10.12.2026). Run once, safe to re-run. Only adds.
-- Run this BEFORE the site update goes live.
-- One optional JSON column with the edition passport, «Кому підійде», tracklist,
-- Spotify link and «Жереб» mood (see src/lib/vinyl.ts). Empty = not shown.
alter table public.products add column if not exists vinyl jsonb;
alter table public.products drop constraint if exists products_vinyl_check;
alter table public.products add constraint products_vinyl_check
  check (vinyl is null or jsonb_typeof(vinyl) = 'object');

-- Check: should show one row «vinyl | jsonb».
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'products' and column_name = 'vinyl';
