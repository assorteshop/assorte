-- Viktor & Rolf Flowerbomb Midnight 30 ml (постачальник notaparfum.ua, код 15636, 28.12.2026).
-- Нічого не видаляє; можна запускати повторно. Картка НЕОПУБЛІКОВАНА (is_published = false).

-- 1. Дозволяємо бренд viktor-rolf (повний список, разом зі значеннями «Звуку» від 27.12).
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical', 'first-press',
    'turntables', 'cartridges', 'styli',
    'dolce-gabbana', 'giorgio-armani', 'montblanc', 'jean-paul-gaultier', 'yves-saint-laurent', 'viktor-rolf'));

-- 2. Картка.
insert into public.products
  (slug, name, tagline, description, price_uah, category, audience, subtype,
   image_url, images, specs, is_published, sort_order)
values (
  'viktor-rolf-flowerbomb-midnight-30-ml-parfumovana-voda',
  'Viktor & Rolf Flowerbomb Midnight 30 ml парфумована вода',
  'Парфумована вода Viktor & Rolf',
  'Нічна версія Flowerbomb: квітковий аромат, темніший і глибший за класичний. Для вечора. Невеликий об''єм — гарний подарунок жінці, щоб спробувати аромат.',
  2490, 'aroma', 'women', 'viktor-rolf',
  'https://images.prom.ua/3966279528_original-viktor-rolf.jpg',
  array['https://images.prom.ua/3966279528_original-viktor-rolf.jpg']::text[],
  '[{"name":"Бренд","value":"Viktor & Rolf"},{"name":"Тип","value":"Парфумована вода (EDP)"},{"name":"Об''єм","value":"30 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2019"},{"name":"Характер","value":"Квітковий"}]'::jsonb,
  false,
  (select coalesce(max(sort_order), 0) from public.products where category = 'aroma') + 10
)
on conflict (slug) do nothing;

-- Перевірка: 1 рядок, viktor-rolf, не опублікований.
select slug, price_uah, audience, subtype, is_published from public.products where subtype = 'viktor-rolf';
