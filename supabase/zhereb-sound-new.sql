-- «Жереб» повертається: розділ «Звук → Жереб», 6 настроїв, лише нові платівки, 3 000 грн.
-- Запускати один раз ПЕРЕД оновленням сайту. Нічого не видаляє.

-- 1. Дозволяємо підрозділ «Жереб» у «Звуку» (до списку додано 'zhereb').
alter table public.products drop constraint if exists products_audience_check;
alter table public.products add constraint products_audience_check
  check (audience is null or audience in ('men', 'women', 'kids', 'bags', 'gloves', 'accessories', 'workshop', 'vinyl', 'music', 'zhereb'));

-- 2. Шість товарів «Жереб» (артикул ZHEREB, варіант «Нова · <Настрій>»). У каталозі вони не показуються —
--    лише на сторінці /zhereb, яка з'явиться, щойно вони будуть опубліковані.
insert into public.products
  (slug, name, tagline, price_uah, category, audience, article, variant_label, images, image_url, is_published, sort_order)
select v.slug, 'Жереб', 'Сліпе побачення з платівкою.', 3000, 'sound', 'zhereb', 'ZHEREB', 'Нова · ' || v.mood,
       array['/images/zhereb/hero-m_1200.webp']::text[], '/images/zhereb/hero-m_1200.webp', true, v.n
from (values
  ('zhereb-nova-doshchova-nedilia', 'Дощова неділя', 1),
  ('zhereb-nova-nichna-doroha',     'Нічна дорога',  2),
  ('zhereb-nova-huchno-na-kukhni',  'Гучно на кухні', 3),
  ('zhereb-nova-peremotka',         'Перемотка',     4),
  ('zhereb-nova-svoie',             'Своє',          5),
  ('zhereb-nova-chystyi-zhereb',    'Чистий жереб',  6)
) as v(slug, mood, n);

-- Перевірка: 6 рядків по 3000.
select variant_label, price_uah, category, audience, is_published from public.products
where upper(article) = 'ZHEREB' order by sort_order;
