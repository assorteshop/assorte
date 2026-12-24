-- 24.12.2026: «Звук → Вініл → Перший прес» — collectible records, a «Вид» of «Вініл» (like Рок / Класика).
-- Allows the «Вид» value 'first-press'. The list is the current one (last: aroma-yves-saint-laurent.sql) + 'first-press'.
-- Adds only; nothing is changed or deleted.
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical', 'first-press',
    'dolce-gabbana', 'giorgio-armani', 'montblanc', 'jean-paul-gaultier', 'yves-saint-laurent'));

-- Check: the rule now lists 'first-press'.
select pg_get_constraintdef(oid) as rule from pg_constraint where conname = 'products_subtype_check';
