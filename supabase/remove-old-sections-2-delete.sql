-- Швидкість, Гаджет, Стиль, Тепло: STEP 2 of 2. DELETES their products for good. Cannot be undone.
-- Run only after step 1. Reviews of these products go with them; past orders keep the name and price.
-- All or nothing: if «Жереб» would be touched in any way, it stops with an error and changes nothing.
do $$
declare
  z_before int; z_after int; other_before int; other_after int;
begin
  if exists (select 1 from public.products where category in ('auto', 'tech', 'style', 'climate')
             and (upper(trim(article)) = 'ZHEREB' or audience = 'zhereb')) then
    raise exception 'СТОП: «Жереб» лежить у розділі, який видаляємо. Нічого не змінено.';
  end if;
  select count(*) into z_before from public.products where upper(trim(article)) = 'ZHEREB';
  if z_before = 0 then raise exception 'СТОП: товарів «Жереб» не знайдено. Нічого не змінено.'; end if;
  select count(*) into other_before from public.products where category is null or category not in ('auto', 'tech', 'style', 'climate');

  delete from public.products where category in ('auto', 'tech', 'style', 'climate');

  select count(*) into z_after from public.products where upper(trim(article)) = 'ZHEREB';
  select count(*) into other_after from public.products;
  if z_after <> z_before or other_after <> other_before then
    raise exception 'СТОП: зачепило інші товари. Нічого не змінено.';
  end if;

  update public.articles set category_slug = null where category_slug in ('sport', 'auto', 'tech', 'style', 'climate');
  update public.home_banners set href = '/catalog' where href ~ '^/catalog/(sport|auto|tech|style|climate)(/|$)';

  -- The removed sections can no longer be chosen.
  alter table public.products drop constraint if exists products_category_check;
  alter table public.products add constraint products_category_check
    check (category in ('aroma', 'watches', 'sound', 'touch', 'gifts'));
  alter table public.articles drop constraint if exists articles_category_slug_check;
  alter table public.articles add constraint articles_category_slug_check
    check (category_slug is null or category_slug in ('aroma', 'watches', 'sound', 'touch', 'gifts'));
end $$;

-- Check: only Аромат, Час, Звук, Дотик (and Подарунки) are left; «Жереб» is in place.
select coalesce(category, 'без розділу') as section, count(*) as products,
       count(*) filter (where upper(trim(article)) = 'ZHEREB') as zhereb
from public.products group by category order by section;
