-- 27.12.2026: «Звук → Музика»: Програвачі вінілових платівок / Головки звукознімача / Голки звукознімача (column subtype).
-- Run BEFORE the site update. Deletes nothing; can be run again.

-- 1. Allow the three new values (the current list + 3).
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical', 'first-press',
    'turntables', 'cartridges', 'styli',
    'dolce-gabbana', 'giorgio-armani', 'montblanc', 'jean-paul-gaultier', 'yves-saint-laurent'));

-- 2. The Victrola player goes to «Програвачі вінілових платівок».
update public.products set subtype = 'turntables'
 where slug = 'prohravach-victrola-empire-6-v-1' and category = 'sound' and audience = 'music';

-- Check: everything in «Музика».
select name, subtype, is_published from public.products where category = 'sound' and audience = 'music' order by subtype, name;
