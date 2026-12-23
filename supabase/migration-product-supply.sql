-- Закупівля (23.12.2026): постачальник, його артикул, штрихкод і ціна закупівлі для кожного товару.
-- Run once, safe to re-run. Only adds.
-- A separate table on purpose: products is readable by everyone (the shop window), this one only by admins,
-- so supplier codes and buy prices never reach the site or the public API.
create table if not exists public.product_supply (
  product_id uuid primary key references public.products (id) on delete cascade,
  supplier text,
  supplier_sku text,
  supplier_url text,
  barcode text,
  buy_price_uah integer check (buy_price_uah is null or buy_price_uah >= 0),
  updated_at timestamptz not null default now()
);
alter table public.product_supply enable row level security;

drop policy if exists "Admin read supply" on public.product_supply;
create policy "Admin read supply" on public.product_supply
  for select using (public.is_admin());
drop policy if exists "Admin insert supply" on public.product_supply;
create policy "Admin insert supply" on public.product_supply
  for insert with check (public.is_admin());
drop policy if exists "Admin update supply" on public.product_supply;
create policy "Admin update supply" on public.product_supply
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admin delete supply" on public.product_supply;
create policy "Admin delete supply" on public.product_supply
  for delete using (public.is_admin());

-- Check: the table exists and has 4 rules (all admin-only).
select policyname, cmd from pg_policies where tablename = 'product_supply' order by policyname;
