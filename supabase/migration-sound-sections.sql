-- «Звук»: sub-sections «Вініл» and «Музика» (9.12.2026). Run once, safe to re-run. Only adds.
-- Run this BEFORE the site update goes live.
-- audience — vinyl = Вініл, music = Музика (subtype stays empty for «Звук»).
alter table public.products drop constraint if exists products_audience_check;
alter table public.products add constraint products_audience_check
  check (audience is null or audience in ('men', 'women', 'kids', 'bags', 'gloves', 'vinyl', 'music'));

-- Check: should show the rule with 'vinyl' and 'music'.
select pg_get_constraintdef(oid) from pg_constraint where conname = 'products_audience_check';
