-- «Аромат»: перемикачі брендів (Усі · Dolce & Gabbana · Giorgio Armani · Montblanc), 15.12.2026.
-- Бренд зберігається в колонці subtype («Вид»), як полиці «Рок / Джаз / Класика» у «Вінілі».
-- Запускати один раз ПЕРЕД оновленням сайту. Нічого не видаляє; можна запускати повторно.

-- 1. Дозволяємо три бренди в subtype (повний список: старі значення + нові).
alter table public.products drop constraint if exists products_subtype_check;
alter table public.products add constraint products_subtype_check
  check (subtype is null or subtype in ('wrist', 'smart', 'accessories',
    'men-bags', 'women-bags', 'travel-bags', 'backpacks', 'men-gloves', 'women-gloves',
    'belts', 'wallets',
    'rock', 'jazz-funk-soul', 'classical',
    'dolce-gabbana', 'giorgio-armani', 'montblanc'));

-- 2. Розкладаємо наявні аромати за брендом за назвою (31 картка: 30 D&G + 1 Armani).
update public.products set subtype = 'dolce-gabbana'
where category = 'aroma' and subtype is null
  and (name ilike '%dolce%gabbana%' or name ilike '%dolce&gabbana%');

update public.products set subtype = 'giorgio-armani'
where category = 'aroma' and subtype is null and name ilike '%armani%';

-- Перевірка: скільки карток у кожного бренду. Рядок з subtype = null — картка без бренду, її покажіть Claude.
select subtype, count(*) from public.products where category = 'aroma' group by subtype order by subtype;
