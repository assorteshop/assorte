-- Brand sections «Аромат», «Звук», «Дотик» (9.12.2026). Run once, safe to re-run. Only adds.
-- Run this BEFORE the site update goes live.
--
-- 1) Products and blog articles may now have the categories aroma, sound, touch.
--    ('sport' stays allowed: the section was removed from the site, the rule just keeps old data valid.)
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('sport', 'tech', 'gifts', 'style', 'climate', 'auto', 'watches', 'aroma', 'sound', 'touch'));

alter table public.articles drop constraint if exists articles_category_slug_check;
alter table public.articles add constraint articles_category_slug_check
  check (category_slug is null
         or category_slug in ('sport', 'tech', 'gifts', 'style', 'climate', 'auto', 'watches', 'aroma', 'sound', 'touch'));

-- 2) Sub-sections of «Дотик» in the same two columns as watches:
--    audience — bags = Сумки, gloves = Рукавички
--    subtype  — men-bags, women-bags, travel-bags, backpacks; men-gloves, women-gloves
alter table public.products drop constraint if exists products_audience_check;
alter table public.products add constraint products_audience_check
  check (audience is null or audience in ('men', 'women', 'kids', 'bags', 'gloves'));

alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves'));

-- Check: should list the four new rules.
select conname from pg_constraint
where conname in ('products_category_check', 'articles_category_slug_check', 'products_audience_check', 'products_subtype_check');
