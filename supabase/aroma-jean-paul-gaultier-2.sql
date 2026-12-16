-- Jean Paul Gaultier, друга партія (постачальник notaparfum.ua, 16.12.2026). Бренд уже дозволений.
-- Нічого не видаляє; можна запускати повторно. Усі картки НЕОПУБЛІКОВАНІ (is_published = false).
-- Однаковий аромат і концентрація = одна картка (спільний article, різний variant_label). Тестер — окремо.

insert into public.products
  (slug, name, tagline, description, price_uah, category, audience, subtype, article, variant_label,
   image_url, images, specs, is_published, sort_order)
select v.slug, v.name, v.tagline, v.description, v.price, 'aroma', v.audience, 'jean-paul-gaultier', v.article, v.variant,
       v.img, array[v.img]::text[], v.specs::jsonb, false,
       (select coalesce(max(sort_order), 0) from public.products where category = 'aroma') + v.n * 10
from (values
  -- Scandal Pour Homme Intense — одна картка, 50 / 100 ml.
  (1, 'jean-paul-gaultier-scandal-pour-homme-intense-50-ml',
      'Jean Paul Gaultier Scandal Pour Homme Intense парфумована вода інтенс', 'Парфумована вода Jean Paul Gaultier', 'men',
      'JPG-SCANDAL-PH-INTENSE', '50 ml',
      'Насичена версія Scandal Pour Homme: деревний аромат зі шкіряним акцентом. Глибокий, впевнений, на вечір і холодний сезон. Подарунок чоловікові, який любить помітні аромати.',
      3890, 'https://images.prom.ua/6721440017_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Парфумована вода інтенс (Eau de Parfum Intense)"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"2025"},{"name":"Характер","value":"Деревний, шкіряний"}]'),
  (2, 'jean-paul-gaultier-scandal-pour-homme-intense-100-ml',
      'Jean Paul Gaultier Scandal Pour Homme Intense парфумована вода інтенс', 'Парфумована вода Jean Paul Gaultier', 'men',
      'JPG-SCANDAL-PH-INTENSE', '100 ml',
      'Насичена версія Scandal Pour Homme: деревний аромат зі шкіряним акцентом. Глибокий, впевнений, на вечір і холодний сезон. Подарунок чоловікові, який любить помітні аромати.',
      5890, 'https://images.prom.ua/6721440018_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Парфумована вода інтенс (Eau de Parfum Intense)"},{"name":"Для кого","value":"Для чоловіків"},{"name":"Рік виходу","value":"2025"},{"name":"Характер","value":"Деревний, шкіряний"}]'),
  -- Scandal Intense (жіночий), 50 ml.
  (3, 'jean-paul-gaultier-scandal-intense-50-ml',
      'Jean Paul Gaultier Scandal Intense 50 ml парфумована вода інтенс', 'Парфумована вода Jean Paul Gaultier', 'women',
      null, null,
      'Жіночий Scandal у насиченій версії: квітковий аромат з бурштиновим теплом і прянощами. Для вечора й особливої події.',
      4990, 'https://images.prom.ua/6721440015_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Парфумована вода інтенс (Eau de Parfum Intense)"},{"name":"Об''єм","value":"50 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2025"},{"name":"Характер","value":"Квітковий, амбровий, пряний"}]'),
  -- Scandal Absolu, 80 ml.
  (4, 'jean-paul-gaultier-scandal-absolu-80-ml',
      'Jean Paul Gaultier Scandal Absolu 80 ml концентровані парфуми', 'Парфуми Jean Paul Gaultier', 'women',
      null, null,
      'Найнасиченіша версія жіночого Scandal: квітково-фруктовий аромат у концентрованій формі. Для вечора, гарний подарунок жінці.',
      6690, 'https://images.prom.ua/6527562990_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Концентровані парфуми (Parfum Concentré)"},{"name":"Об''єм","value":"80 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"2024"},{"name":"Характер","value":"Квітковий, фруктовий"}]'),
  -- La Belle Paradise Garden, 125 ml. Постачальник пише «для чоловіків», але La Belle — жіноча лінія: уточнити.
  (5, 'jean-paul-gaultier-la-belle-paradise-garden-125-ml',
      'Jean Paul Gaultier La Belle Paradise Garden 125 ml парфумована вода', 'Парфумована вода Jean Paul Gaultier', 'women',
      null, null,
      'Свіжа версія La Belle — зелений, легкий, «садовий» характер. Для дня й теплого сезону.',
      6790, 'https://images.prom.ua/6191174475_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Парфумована вода (EDP)"},{"name":"Об''єм","value":"125 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Характер","value":"Свіжий"}]'),
  -- Classique 30 ml — повний флакон.
  (6, 'jean-paul-gaultier-classique-30-ml-tualetna-voda',
      'Jean Paul Gaultier Classique 30 ml туалетна вода', 'Туалетна вода Jean Paul Gaultier', 'women',
      null, null,
      'Класика Jean Paul Gaultier з 1993 року у впізнаваному флаконі-силуеті. Теплий квітковий аромат з ванільною базою. Невеликий об''єм — гарний перший подарунок.',
      2590, 'https://images.prom.ua/5291663047_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Туалетна вода (EDT)"},{"name":"Об''єм","value":"30 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"1993"}]'),
  -- Classique 100 ml (тестер) — окремо.
  (7, 'jean-paul-gaultier-classique-100-ml-tester-tualetna-voda',
      'Jean Paul Gaultier Classique 100 ml (тестер) туалетна вода', 'Туалетна вода Jean Paul Gaultier', 'women',
      null, null,
      'Тестер — той самий аромат у технічній упаковці, без подарункової коробки; кришка може бути відсутня. Класика Jean Paul Gaultier з 1993 року: теплий квітковий аромат з ванільною базою. Для себе, не як основний подарунок.',
      3990, 'https://images.prom.ua/4107821545_original-jean-paul.jpg',
      '[{"name":"Бренд","value":"Jean Paul Gaultier"},{"name":"Тип","value":"Туалетна вода (EDT), тестер"},{"name":"Об''єм","value":"100 мл"},{"name":"Для кого","value":"Для жінок"},{"name":"Рік виходу","value":"1993"}]')
) as v(n, slug, name, tagline, audience, article, variant, description, price, img, specs)
on conflict (slug) do nothing;

-- Перевірка: 10 рядків бренду (3 вчорашні + 7 нових), нові не опубліковані.
select slug, article, variant_label, price_uah, audience, is_published from public.products
where subtype = 'jean-paul-gaultier' order by sort_order;
