-- 29.12.2026: advertising banners for the other sections too («Час» now, the rest later without new SQL).
-- Safe to re-run. Deletes nothing: only widens the list of allowed rows in site_settings.
alter table public.site_settings drop constraint if exists site_settings_key_check;
alter table public.site_settings add constraint site_settings_key_check check (key in (
  'seller_name', 'seller_tax_id', 'seller_address',
  'contact_phone', 'contact_email', 'work_hours',
  'social_instagram', 'social_telegram', 'social_facebook', 'social_tiktok',
  'banners_aroma', 'banners_watches', 'banners_sound', 'banners_touch', 'banners_gifts'
));

-- Check: should show one row that mentions banners_watches.
select conname, pg_get_constraintdef(oid) from pg_constraint
where conrelid = 'public.site_settings'::regclass and conname = 'site_settings_key_check';
