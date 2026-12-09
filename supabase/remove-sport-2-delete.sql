-- «Спорт і актив»: STEP 2 of 2. DELETES the section's products for good.
-- Run only after step 1 and after the CSV backup is saved.
-- What happens with linked data (set by the existing tables):
--   reviews of these products are deleted with them (on delete cascade);
--   past orders keep the product name and price, only the link to the product is cleared (on delete set null);
--   blog articles that featured one of them keep the text, only the link is cleared (on delete set null).
-- Photos in Storage stay (they break nothing); they can be cleaned later.

begin;

delete from public.products where category = 'sport';

-- Articles of the section stay published, just without a category.
update public.articles set category_slug = null where category_slug = 'sport';

-- Home-page blocks that pointed to the section now lead to the whole catalogue.
update public.home_banners set href = '/catalog' where href like '/catalog/sport%';

commit;

-- Check: should return 0.
select count(*) as sport_left from public.products where category = 'sport';
