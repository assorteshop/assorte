-- 29.12.2026: advertising banners of the «Аромат» page. Safe to re-run. Deletes nothing.
-- No new table: one more allowed row in site_settings, `banners_aroma`, which may be longer than the others.
alter table public.site_settings drop constraint if exists site_settings_key_check;
alter table public.site_settings add constraint site_settings_key_check check (key in (
  'seller_name', 'seller_tax_id', 'seller_address',
  'contact_phone', 'contact_email', 'work_hours',
  'social_instagram', 'social_telegram', 'social_facebook', 'social_tiktok',
  'banners_aroma'
));
alter table public.site_settings drop constraint if exists site_settings_value_check;
alter table public.site_settings add constraint site_settings_value_check
  check (char_length(value) <= case when key like 'banners\_%' then 3000 else 500 end);

-- Check: should show two rows, the first one mentions banners_aroma.
select conname, pg_get_constraintdef(oid) from pg_constraint
where conrelid = 'public.site_settings'::regclass and contype = 'c' order by conname;
