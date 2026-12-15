-- Montblanc Explorer, 100 ml, парфумована вода: повний флакон і тестер (постачальник notaparfum.ua, 15.12.2026).
-- Запускати ПІСЛЯ migration-aroma-brands.sql. Нічого не видаляє.
-- Обидві картки додаються НЕОПУБЛІКОВАНИМИ (is_published = false): публікувати в адмінці лише після
-- документів постачальника (договір, накладні з точними назвами, хто ввіз в Україну).
-- Фото — з картки постачальника на prom.ua: перед публікацією підтвердити, що постачальник дозволяє їх використовувати.

insert into public.products
  (slug, name, tagline, description, price_uah, category, audience, subtype, image_url, images, specs, is_published, sort_order)
select v.slug, v.name, 'Парфумована вода Montblanc', v.description, v.price, 'aroma', 'men', 'montblanc',
       v.img, array[v.img]::text[], v.specs::jsonb, false,
       (select coalesce(max(sort_order), 0) from public.products where category = 'aroma') + v.n * 10
from (values
  (1, 'montblanc-explorer-100-ml-parfumovana-voda',
      'Montblanc Explorer 100 ml парфумована вода',
      'Аромат для чоловіка, якого тягне в дорогу: свіжий старт бергамоту й рожевого перцю, а далі — тепле дерево, ветивер і шкіра. Спокійний, впевнений, без солодкості. Пасує на щодень і в подорож, у будь-який сезон.',
      3290, 'https://images.prom.ua/4008590891_original-montblanc-explorer.jpg',
      '[{"name":"Бренд","value":"Montblanc"},{"name":"Тип","value":"Парфумована вода (EDP)"},{"name":"Об''єм","value":"100 мл"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"2019"},{"name":"Характер","value":"Деревний, ароматичний, шкіряний"},{"name":"Верхні ноти","value":"Бергамот, рожевий перець, мускатна шавлія"}]'),
  (2, 'montblanc-explorer-100-ml-tester-parfumovana-voda',
      'Montblanc Explorer 100 ml (тестер) парфумована вода',
      'Тестер — той самий аромат у технічній упаковці, без подарункової коробки; кришка може бути відсутня. Свіжий старт бергамоту й рожевого перцю, далі — тепле дерево, ветивер і шкіра. Для себе, не як основний подарунок.',
      3190, 'https://images.prom.ua/3590422606_original-montblanc-explorer.jpg',
      '[{"name":"Бренд","value":"Montblanc"},{"name":"Тип","value":"Парфумована вода (EDP), тестер"},{"name":"Об''єм","value":"100 мл"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"2019"},{"name":"Характер","value":"Деревний, ароматичний, шкіряний"},{"name":"Верхні ноти","value":"Бергамот, рожевий перець, мускатна шавлія"}]')
) as v(n, slug, name, description, price, img, specs)
on conflict (slug) do nothing;

-- Перевірка: 2 рядки, бренд montblanc, не опубліковані.
select slug, name, price_uah, audience, subtype, is_published from public.products
where subtype = 'montblanc' order by sort_order;
