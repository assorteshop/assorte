-- «Дотик → Аксесуари» (Ремені / Гаманці), 12.12.2026. Run once, safe to re-run. Only adds.
-- Run this BEFORE the site update goes live: without it a product cannot be saved in «Аксесуари».
--
-- 1) New sub-section of «Дотик» in the audience column: accessories = Аксесуари.
alter table public.products drop constraint if exists products_audience_check;
alter table public.products add constraint products_audience_check
  check (audience is null or audience in ('men', 'women', 'kids', 'bags', 'gloves', 'accessories', 'vinyl', 'music'));

-- 2) Its kinds in the subtype column: belts = Ремені, wallets = Гаманці.
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical'));

-- Check: both rules should mention the new values.
select conname, pg_get_constraintdef(oid) from pg_constraint
where conname in ('products_audience_check', 'products_subtype_check');
