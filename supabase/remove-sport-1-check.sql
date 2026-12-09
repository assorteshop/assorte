-- «Спорт і актив»: STEP 1 of 2. Only reads, changes nothing.
-- Run in Supabase → SQL Editor, then press «Export → CSV» above the result to keep a backup.

-- 1) All products of the section (published and hidden), with everything needed to restore them.
select p.*,
       (select count(*) from public.product_reviews r where r.product_id = p.id) as reviews,
       (select count(*) from public.order_items i where i.product_id = p.id)     as in_orders
from public.products p
where p.category = 'sport'
order by p.name;

-- 2) Blog articles and home-page blocks that point to the section (run separately if needed):
-- select id, title, slug, is_published from public.articles where category_slug = 'sport';
-- select slot, title, href from public.home_banners where href like '/catalog/sport%';
