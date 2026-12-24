-- 24.12.2026: records saved while «Перший прес» was its own «Звук» sub-section (audience 'first-press')
-- move to «Вініл» with «Вид: Перший прес». Changes only those rows.
update public.products
   set audience = 'vinyl', subtype = 'first-press'
 where category = 'sound' and audience = 'first-press';

-- Check: these records, now in «Вініл → Перший прес».
select name, audience, subtype, is_published from public.products
 where category = 'sound' and subtype = 'first-press';
