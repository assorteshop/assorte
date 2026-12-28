-- Швидкість, Гаджет, Стиль, Тепло: STEP 1 of 2. Only reads, changes nothing.
with old as (select * from public.products where category in ('auto', 'tech', 'style', 'climate')),
kept as (select * from public.products where category is null or category not in ('auto', 'tech', 'style', 'climate')),
used as ( -- photos that anything we keep still uses
  select distinct m[1] as name from (
    select to_jsonb(k)::text as t from kept k
    union all select to_jsonb(a)::text from public.articles a
    union all select to_jsonb(b)::text from public.home_banners b
    union all select to_jsonb(s)::text from public.site_settings s
  ) x, regexp_matches(x.t, '/public/products/([^"''\\?#)<> ]+)', 'g') m),
files as (
  select o.name, coalesce((o.metadata->>'size')::bigint, 0) as size, u.name is not null as in_use
  from storage.objects o left join used u on u.name = o.name where o.bucket_id = 'products')
select 1 as n, 'ВИДАЛИТИ: ' || case category when 'auto' then 'Швидкість' when 'tech' then 'Гаджет' when 'style' then 'Стиль' else 'Тепло' end as what,
       count(*)::text || ' товарів, з них опубліковано ' || count(*) filter (where is_published) as value from old group by category
union all select 2, 'Відгуки, що зникнуть разом із товарами', count(*)::text from public.product_reviews r join old on old.id = r.product_id
union all select 3, 'Рядки в замовленнях (назва й ціна залишаться)', count(*)::text from public.order_items i join old on old.id = i.product_id
union all select 4, 'Статті цих розділів (залишаться, але без розділу)', count(*)::text || coalesce(': ' || string_agg(title, '; '), '') from public.articles where category_slug in ('auto', 'tech', 'style', 'climate')
union all select 5, 'Жереб серед того, що видаляємо (має бути 0)', count(*)::text from old where upper(trim(article)) = 'ZHEREB' or audience = 'zhereb'
union all select 6, 'Жереб залишається', count(*)::text || ' товарів, розділ ' || coalesce(string_agg(distinct category, ', '), 'немає') from kept where upper(trim(article)) = 'ZHEREB'
union all select 7, 'ЗАЛИШАЄТЬСЯ: ' || coalesce(category, 'без розділу'), count(*)::text || ' товарів' from kept group by category
union all select 8, 'Фото у сховищі всього', count(*)::text || ' файлів, ' || pg_size_pretty(coalesce(sum(size), 0)) from files
union all select 9, 'Фото, що стануть непотрібні', count(*)::text || ' файлів, ' || pg_size_pretty(coalesce(sum(size), 0)) from files where not in_use
order by n, what;
