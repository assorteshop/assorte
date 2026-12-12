-- «Дотик → Майстерня» (handmade bags made to order), 12.12.2026. Run once, safe to re-run. Only adds.
-- Run this BEFORE the site update goes live: without it a product cannot be saved in «Майстерня».
-- Sizes with their own prices need nothing new: they are variants (same article, «Варіант» = size).
alter table public.products drop constraint if exists products_audience_check;
alter table public.products add constraint products_audience_check
  check (audience is null or audience in ('men', 'women', 'kids', 'bags', 'gloves', 'accessories', 'workshop', 'vinyl', 'music'));

-- Check: the rule should mention 'workshop'.
select pg_get_constraintdef(oid) from pg_constraint where conname = 'products_audience_check';
