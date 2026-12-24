-- 24.12.2026: «Звук → Перший прес» — collectible records only.
-- Allows the new sub-section value 'first-press' on products. Adds only; nothing is changed or deleted.
alter table public.products drop constraint if exists products_audience_check;
alter table public.products add constraint products_audience_check
  check (audience is null or audience in ('men', 'women', 'kids', 'bags', 'gloves', 'accessories', 'workshop', 'vinyl', 'first-press', 'music', 'zhereb'));

-- Check: the rule now lists 'first-press'.
select pg_get_constraintdef(oid) as rule from pg_constraint where conname = 'products_audience_check';
