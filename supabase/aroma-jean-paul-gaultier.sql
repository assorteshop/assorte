-- Jean Paul Gaultier (постачальник notaparfum.ua, 16.12.2026). Нічого не видаляє; можна запускати повторно.
-- Обидві картки НЕОПУБЛІКОВАНІ (is_published = false): публікувати в адмінці після документів постачальника.

-- 1. Дозволяємо бренд jean-paul-gaultier (повний список: старі значення + новий).
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical',
    'dolce-gabbana', 'giorgio-armani', 'montblanc', 'jean-paul-gaultier'));

-- 2. Gaultier Divine Le Parfum — ОДНА картка з вибором об'єму (спільний артикул JPG-DIVINE-LE-PARFUM).
-- 3. Le Beau Male 125 ml (тестер) — окрема картка: це інший аромат (чоловічий, туалетна вода).
insert into public.products
  (slug, name, tagline, description, price_uah, category, audience, subtype, article, variant_label,
   image_url, images, specs, is_published, sort_order)
select v.slug, v.name, v.tagline, v.description, v.price, 'aroma', v.audience, 'jean-paul-gaultier', v.article, v.variant,
       v.img, array[v.img]::text[], v.specs::jsonb, false,
       (select coalesce(max(sort_order), 0) from public.products where category = 'aroma') + v.n * 10
from (values
  (1, 'jean-paul-gaultier-divine-le-parfum-50-ml',
      'Jean Paul Gaultier Divine Le Parfum парфумована вода інтенс', 'Парфумована вода Jean Paul Gaultier', 'women',
      'JPG-DIVINE-LE-PARFUM', '50 ml',
      'Квітковий аромат з теплом бурштину: букет квітів, солоний морський акорд і бензоїн. Тепліший і глибший за класичну Divine. Для вечора й особливих подій, гарний подарунок жінці.',
      4890, 'https://images.prom.ua/6488195662_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Парфумована вода інтенс (Eau de Parfum Intense)"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2024"},{"name":"Характер","value":"Квітковий, бурштиновий, морський"}]'),
  (2, 'jean-paul-gaultier-divine-le-parfum-100-ml',
      'Jean Paul Gaultier Divine Le Parfum парфумована вода інтенс', 'Парфумована вода Jean Paul Gaultier', 'women',
      'JPG-DIVINE-LE-PARFUM', '100 ml',
      'Квітковий аромат з теплом бурштину: букет квітів, солоний морський акорд і бензоїн. Тепліший і глибший за класичну Divine. Для вечора й особливих подій, гарний подарунок жінці.',
      6790, 'https://images.prom.ua/6488195661_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Парфумована вода інтенс (Eau de Parfum Intense)"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2024"},{"name":"Характер","value":"Квітковий, бурштиновий, морський"}]'),
  (3, 'jean-paul-gaultier-le-beau-male-125-ml-tester-tualetna-voda',
      'Jean Paul Gaultier Le Beau Male 125 ml (тестер) туалетна вода', 'Туалетна вода Jean Paul Gaultier', 'men',
      null, null,
      'Тестер — той самий аромат у технічній упаковці, без подарункової коробки; кришка може бути відсутня. Свіжий фужерний аромат для чоловіка — чистий, впевнений, на щодень. Для себе, не як основний подарунок.',
      3990, 'https://images.prom.ua/3311952841_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Туалетна вода (EDT), тестер"},{"name":"Об''єм","value":"125 мл"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"2013"},{"name":"Характер","value":"Свіжий, фужерний"}]')
) as v(n, slug, name, tagline, audience, article, variant, description, price, img, specs)
on conflict (slug) do nothing;

-- Перевірка: 3 рядки, бренд jean-paul-gaultier, не опубліковані; у Divine однаковий артикул.
select slug, article, variant_label, price_uah, audience, is_published from public.products
where subtype = 'jean-paul-gaultier' order by sort_order;
