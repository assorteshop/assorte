-- Yves Saint Laurent (постачальник notaparfum.ua, 16.12.2026). Нічого не видаляє; можна запускати повторно.
-- Усі картки НЕОПУБЛІКОВАНІ. Opium EDT — одна картка 50 / 90 ml; тестери — окремо.

-- 1. Дозволяємо бренд yves-saint-laurent (повний список).
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical',
    'dolce-gabbana', 'giorgio-armani', 'montblanc', 'jean-paul-gaultier', 'yves-saint-laurent'));

-- 2. Картки.
insert into public.products
  (slug, name, tagline, description, price_uah, category, audience, subtype, article, variant_label,
   image_url, images, specs, is_published, sort_order)
select v.slug, v.name, v.tagline, v.description, v.price, 'aroma', 'women', 'yves-saint-laurent', v.article, v.variant,
       v.img, array[v.img]::text[], v.specs::jsonb, false,
       (select coalesce(max(sort_order), 0) from public.products where category = 'aroma') + v.n * 10
from (values
  (1, 'yves-saint-laurent-opium-50-ml-tualetna-voda',
      'Yves Saint Laurent Opium туалетна вода', 'Туалетна вода Yves Saint Laurent', 'YSL-OPIUM-EDT', '50 ml',
      'Легендарний Opium у версії туалетної води: пряний, теплий, з деревом і квітами. Для вечора й холодного сезону, подарунок жінці з характером.',
      4990, 'https://images.prom.ua/3590365773_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Туалетна вода (EDT)"},{"name":"Для кого","value":"Для жінок"},{"name":"Характер","value":"Пряний, деревний, квітковий"}]'),
  (2, 'yves-saint-laurent-opium-90-ml-tualetna-voda',
      'Yves Saint Laurent Opium туалетна вода', 'Туалетна вода Yves Saint Laurent', 'YSL-OPIUM-EDT', '90 ml',
      'Легендарний Opium у версії туалетної води: пряний, теплий, з деревом і квітами. Для вечора й холодного сезону, подарунок жінці з характером.',
      6790, 'https://images.prom.ua/3590365775_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Туалетна вода (EDT)"},{"name":"Для кого","value":"Для жінок"},{"name":"Характер","value":"Пряний, деревний, квітковий"}]'),
  (3, 'yves-saint-laurent-opium-90-ml-tester-tualetna-voda',
      'Yves Saint Laurent Opium 90 ml (тестер) туалетна вода', 'Туалетна вода Yves Saint Laurent', null, null,
      'Тестер — той самий аромат у технічній упаковці, без подарункової коробки; кришка може бути відсутня. Пряний, теплий Opium з деревом і квітами. Для себе, не як основний подарунок.',
      4490, 'https://images.prom.ua/3590365775_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Туалетна вода (EDT), тестер"},{"name":"Об''єм","value":"90 мл"},{"name":"Для кого","value":"Для жінок"}]'),
  (4, 'yves-saint-laurent-black-opium-50-ml-parfumovana-voda',
      'Yves Saint Laurent Black Opium 50 ml парфумована вода', 'Парфумована вода Yves Saint Laurent', null, null,
      'Один з найвідоміших жіночих ароматів десятиліття: кава, ваніль і білі квіти. Солодкий, теплий, вечірній. Подарунок, який впізнають.',
      4990, 'https://images.prom.ua/3590365777_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Парфумована вода (EDP)"},{"name":"Об''єм","value":"50 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2014"}]'),
  (5, 'yves-saint-laurent-black-opium-le-parfum-90-ml-tester',
      'Yves Saint Laurent Black Opium Le Parfum 90 ml (тестер)', 'Парфумована вода Yves Saint Laurent', null, null,
      'Тестер — той самий аромат у технічній упаковці, без подарункової коробки; кришка може бути відсутня. Найнасиченіша версія Black Opium з акцентом на ваніль. Для себе, не як основний подарунок.',
      5490, 'https://images.prom.ua/4264460181_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Парфумована вода (Le Parfum), тестер"},{"name":"Об''єм","value":"90 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2022"}]'),
  (6, 'yves-saint-laurent-black-opium-glitter-90-ml-tester',
      'Yves Saint Laurent Black Opium Glitter 90 ml (тестер) парфумована вода', 'Парфумована вода Yves Saint Laurent', null, null,
      'Тестер — той самий аромат у технічній упаковці, без подарункової коробки; кришка може бути відсутня. Black Opium Glitter — м''якша, «зефірно-мускусна» версія Black Opium. Для себе, не як основний подарунок.',
      5390, 'https://images.prom.ua/6933442235_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Парфумована вода (EDP), тестер"},{"name":"Об''єм","value":"90 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2024"}]'),
  -- Унісекс за даними постачальника; на сайті унісексу немає — поставлено «Для жінок». Ціна висока: див. повідомлення.
  (7, 'yves-saint-laurent-blouse-impertinent-rose-125-ml',
      'Yves Saint Laurent Blouse Impertinent Rose 125 ml парфумована вода', 'Парфумована вода Yves Saint Laurent', null, null,
      'Аромат з колекції-гардероба Yves Saint Laurent: троянда на теплій деревній основі. Рідкісний, дорогий, для поціновувачів. Підійде й чоловікові, й жінці.',
      20990, 'https://images.prom.ua/7567693735_original-yves-saint.jpg',
      '[{"name":"Бренд","value":"Yves Saint Laurent"},{"name":"Тип","value":"Парфумована вода (EDP)"},{"name":"Об''єм","value":"125 мл"},{"name":"Для кого","value":"Унісекс"},{"name":"Рік виходу","value":"2025"},{"name":"Характер","value":"Деревний, східний"}]')
) as v(n, slug, name, tagline, article, variant, description, price, img, specs)
on conflict (slug) do nothing;

-- Перевірка: 7 рядків YSL, не опубліковані.
select slug, article, variant_label, price_uah, audience, is_published from public.products
where subtype = 'yves-saint-laurent' order by sort_order;
