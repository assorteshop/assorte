-- Giorgio Armani (постачальник notaparfum.ua, 16.12.2026). Бренд уже дозволений. Нічого не видаляє; можна запускати повторно.
-- Усі картки НЕОПУБЛІКОВАНІ. Acqua di Giò Pour Homme EDT — одна картка 50 / 200 ml; Profondo — окремо (інша концентрація й аромат).

insert into public.products
  (slug, name, tagline, description, price_uah, category, audience, subtype, article, variant_label,
   image_url, images, specs, is_published, sort_order)
select v.slug, v.name, v.tagline, v.description, v.price, 'aroma', 'men', 'giorgio-armani', v.article, v.variant,
       v.img, array[v.img]::text[], v.specs::jsonb, false,
       (select coalesce(max(sort_order), 0) from public.products where category = 'aroma') + v.n * 10
from (values
  (1, 'giorgio-armani-acqua-di-gio-pour-homme-50-ml-tualetna-voda',
      'Giorgio Armani Acqua di Giò Pour Homme туалетна вода', 'Туалетна вода Giorgio Armani',
      'GA-ACQUA-DI-GIO-EDT', '50 ml',
      'Класика свіжих чоловічих ароматів з 1996 року: морська свіжість і цитрус на чистій деревній базі. Легкий, доглянутий, на щодень і літо. Безпрограшний подарунок чоловікові.',
      2890, 'https://images.prom.ua/6941583679_original-giorgio-armani.jpg',
      '[{"name":"Бренд","value":"Giorgio Armani"},{"name":"Тип","value":"Туалетна вода (EDT)"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"1996"},{"name":"Характер","value":"Свіжий, водяний, фужерний"}]'),
  (2, 'giorgio-armani-acqua-di-gio-pour-homme-200-ml-tualetna-voda',
      'Giorgio Armani Acqua di Giò Pour Homme туалетна вода', 'Туалетна вода Giorgio Armani',
      'GA-ACQUA-DI-GIO-EDT', '200 ml',
      'Класика свіжих чоловічих ароматів з 1996 року: морська свіжість і цитрус на чистій деревній базі. Легкий, доглянутий, на щодень і літо. Безпрограшний подарунок чоловікові.',
      5390, 'https://images.prom.ua/3590443750_original-giorgio-armani.jpg',
      '[{"name":"Бренд","value":"Giorgio Armani"},{"name":"Тип","value":"Туалетна вода (EDT)"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"1996"},{"name":"Характер","value":"Свіжий, водяний, фужерний"}]'),
  (3, 'giorgio-armani-acqua-di-gio-profondo-100-ml-parfumovana-voda',
      'Giorgio Armani Acqua di Giò Profondo 100 ml парфумована вода', 'Парфумована вода Giorgio Armani',
      null, null,
      'Глибша, тепліша версія Acqua di Giò: морська свіжість на деревній основі. Стійкіший за класичну туалетну воду, пасує й на вечір. Подарунок чоловікові, який уже любить Acqua di Giò.',
      5590, 'https://images.prom.ua/7627044403_original-giorgio-armani.jpg',
      '[{"name":"Бренд","value":"Giorgio Armani"},{"name":"Тип","value":"Парфумована вода (EDP)"},{"name":"Об''єм","value":"100 мл"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"2020"},{"name":"Характер","value":"Свіжий, деревний"}]')
) as v(n, slug, name, tagline, article, variant, description, price, img, specs)
on conflict (slug) do nothing;

-- Перевірка: Armani — 2 старі картки Sì + 3 нові рядки (не опубліковані).
select slug, article, variant_label, price_uah, audience, is_published from public.products
where subtype = 'giorgio-armani' order by sort_order;
