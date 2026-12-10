-- «Вініл»: genre shelves and «Епоха» (10.12.2026). Run once, safe to re-run. Only adds.
-- Run this BEFORE the site update goes live.
--
-- 1) Shelves inside «Звук → Вініл», in the subtype column:
--    rock = Рок, jazz-funk-soul = Джаз, фанк, соул, classical = Класика.
--    («Жереб» is a link to its own page, it needs no value here.)
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'rock', 'jazz-funk-soul', 'classical'));

-- 2) «Епоха»: decade of the original release, vinyl only, optional.
alter table public.products add column if not exists decade text;
alter table public.products drop constraint if exists products_decade_check;
alter table public.products add constraint products_decade_check
  check (decade is null or decade in ('50-60s', '70s', '80s', '90s', '2000s'));

-- Check: two rules and the new column.
select conname, pg_get_constraintdef(oid) from pg_constraint
where conname in ('products_subtype_check', 'products_decade_check');
