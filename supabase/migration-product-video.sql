-- 28.12.2026: advertising clip of a product. Run once BEFORE the site update; safe to re-run. Only adds.
-- One optional JSON column: { url, poster, price } (see src/lib/product-video.ts). Empty = photo as before.
alter table public.products add column if not exists video jsonb;
alter table public.products drop constraint if exists products_video_check;
alter table public.products add constraint products_video_check
  check (video is null or (jsonb_typeof(video) = 'object' and video ? 'url'));

-- Check: should show one row «video | jsonb».
select column_name, data_type from information_schema.columns
where table_schema = 'public' and table_name = 'products' and column_name = 'video';
