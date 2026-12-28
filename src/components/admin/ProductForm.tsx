"use client";

import { useActionState, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { saveProduct, type FormState } from "@/app/admin/actions";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { vinylMoods, type VinylInfo } from "@/lib/vinyl";
import type { ProductSupply } from "@/lib/product-supply";
import type { ProductVideo } from "@/lib/product-video";
import { VideoFields } from "./VideoFields";
import { categories, decades, groupsOf, hasDecade, hasSubsections, subsectionLabels, typesOf } from "@/lib/categories";
import { fromPriceRow } from "@/lib/sale-price";
import { createSupabaseBrowser } from "@/lib/supabase-browser";

type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  price_uah: number;
  old_price_uah?: number | null;
  badge: string | null;
  category: string | null;
  colors: string[] | null;
  article: string | null;
  variant_label: string | null;
  specs?: { name: string; value: string }[] | null;
  images: string[] | null;
  image_url: string | null;
  is_published: boolean;
  is_featured: boolean;
  mono_parts?: boolean | null;
  audience?: string | null;
  subtype?: string | null;
  decade?: string | null;
  vinyl?: VinylInfo | null;
  video?: ProductVideo | null;
  sort_order: number;
};

const initial: FormState = { error: null };
const field = "mt-1.5 w-full rounded-[4px] border border-line bg-white px-4 text-[14px] h-12";
const label = "block text-[13px]";
const area = "mt-1.5 w-full rounded-[4px] border border-line bg-white px-4 py-3 text-[14px]";

const translit: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y",
  і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s",
  т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "iu",
  я: "ia", ы: "y", э: "e", ё: "e", ъ: "",
};

const toSlug = (name: string) =>
  name
    .toLowerCase()
    .split("")
    .map((ch) => translit[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

type Prefill = Partial<Pick<Product, "name" | "tagline" | "description" | "category" | "badge" | "colors" | "article" | "sort_order">>;

// Whatever is typed into the address field becomes latin letters, digits and hyphens.
const normalizeSlug = (v: string) =>
  v
    .toLowerCase()
    .split("")
    .map((ch) => translit[ch] ?? ch)
    .join("")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-");

const trimSlug = (v: string) => v.replace(/^-+|-+$/g, "");

export function ProductForm({
  product,
  prefill,
  back,
  supply,
}: {
  product?: Product;
  prefill?: Prefill;
  back?: string;
  supply?: ProductSupply | null;
}) {
  const base = product ?? prefill;
  const prices = product ? fromPriceRow(product) : null;
  const [state, action, pending] = useActionState(saveProduct, initial);
  const [name, setName] = useState(base?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [category, setCategory] = useState(base?.category ?? "");
  // Level-1 sub-section («Для кого» / «Розділ»); the level-2 list depends on it (e.g. bags or gloves).
  // A value no longer in the list (e.g. a removed sub-section) shows «Оберіть…», not the first item by mistake.
  const [group, setGroup] = useState(
    product?.audience && groupsOf(base?.category).some((g) => g.slug === product.audience) ? product.audience : "",
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [images, setImages] = useState<string[]>(
    product?.images?.length ? product.images : product?.image_url ? [product.image_url] : [],
  );
  const [specs, setSpecs] = useState<{ name: string; value: string }[]>(product?.specs ?? []);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [videoBusy, setVideoBusy] = useState(false);

  const onName = (v: string) => {
    setName(v);
    if (!slugTouched) setSlug(toSlug(v));
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setUploadError("");
    const supabase = createSupabaseBrowser();
    const folder = /^[a-z0-9-]+$/.test(slug) && slug ? slug : "misc";

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) {
        setUploadError("Можна завантажувати лише зображення.");
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        setUploadError("Фото більше 8 МБ. Зменште його й спробуйте ще раз.");
        continue;
      }
      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage
        .from("products")
        .upload(path, file, { cacheControl: "31536000", contentType: file.type });
      if (error) {
        setUploadError(`Не вдалося завантажити: ${error.message}`);
        continue;
      }
      const { data } = supabase.storage.from("products").getPublicUrl(path);
      setImages((prev) => [...prev, data.publicUrl]);
    }
    setUploading(false);
  };

  const move = (i: number, dir: -1 | 1) =>
    setImages((prev) => {
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <form action={action} className="mt-6 space-y-8">
      {back && <input type="hidden" name="back" value={back} />}
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="specs" value={JSON.stringify(specs)} />

      <div className="grid gap-5 md:grid-cols-2">
        <label className={`${label} md:col-span-2`}>
          Назва
          <input name="name" required value={name} onChange={(e) => onName(e.target.value)} className={field} />
        </label>
        <label className={label}>
          Адреса сторінки (латиницею)
          <input
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(normalizeSlug(e.target.value));
            }}
            onBlur={() => setSlug((v) => trimSlug(v))}
            className={field}
          />
          <span className="mt-1 block text-[12px] text-muted">/products/{slug || "…"}</span>
        </label>
        <label className={label}>
          Категорія
          <select name="category" required value={category} onChange={(e) => {
            setCategory(e.target.value);
            setGroup("");
          }} className={field}>
            <option value="" disabled>Оберіть…</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </label>
        {hasSubsections(category) && (
          <div className="grid gap-4 rounded-[6px] bg-white p-4 md:col-span-2 md:grid-cols-2">
            <label className={label}>
              {subsectionLabels(category).group}
              <select
                key={`group-${category}`}
                name="audience"
                required
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className={field}
              >
                <option value="" disabled>Оберіть…</option>
                {groupsOf(category).map((a) => (
                  <option key={a.slug} value={a.slug}>{a.name}</option>
                ))}
              </select>
            </label>
            {typesOf(category, group).length > 0 && (
              <label className={label}>
                {subsectionLabels(category).type}
                <select
                  key={`type-${category}-${group}`}
                  name="subtype"
                  required
                  defaultValue={typesOf(category, group).some((t) => t.slug === product?.subtype) ? product?.subtype ?? "" : ""}
                  className={field}
                >
                  <option value="" disabled>Оберіть…</option>
                  {typesOf(category, group).map((t) => (
                    <option key={t.slug} value={t.slug}>{t.name}</option>
                  ))}
                </select>
              </label>
            )}
            {hasDecade(category, group) && (
              <label className={label}>
                Епоха (необовʼязково)
                <select name="decade" defaultValue={product?.decade ?? ""} className={field}>
                  <option value="">Не вказано</option>
                  {decades.map((d) => (
                    <option key={d.slug} value={d.slug}>{d.name}</option>
                  ))}
                </select>
                <span className="mt-1 block text-[12px] text-muted">Десятиліття оригінального виходу альбому (для класики — запису).</span>
              </label>
            )}
          </div>
        )}
        {hasDecade(category, group) && <VinylFields vinyl={product?.vinyl} />}
        <label className={label}>
          Ціна, грн
          <input name="price_uah" type="number" min={0} step={1} required defaultValue={prices?.regular ?? ""} className={field} />
        </label>
        <label className={label}>
          Ціна зі знижкою, грн (необовʼязково)
          <input name="sale_price_uah" type="number" min={0} step={1} defaultValue={prices?.sale ?? ""} placeholder="Порожньо — без знижки" className={field} />
          <span className="mt-1 block text-[12px] text-muted">Покупець платить цю ціну, а звичайна показується перекресленою.</span>
        </label>
        <label className={label}>
          Плашка на фото (необовʼязково)
          <input name="badge" defaultValue={base?.badge ?? ""} maxLength={30} placeholder="Наприклад: Новинка" className={field} />
        </label>
        <div className="rounded-[6px] bg-white p-4 md:col-span-2">
          <p className="text-[13px]">Групування товарів</p>
          <p className="mt-1 text-[12px] text-muted">
            Товари з однаковим артикулом на сайті збираються в одну картку з вибором варіанта
            (наприклад, гантелі 5 кг, 10 кг, 15 кг). Назва в усіх варіантів однакова, різниться лише варіант.
          </p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className={label}>
              Артикул товару
              <input name="article" defaultValue={base?.article ?? ""} maxLength={40} placeholder="Наприклад: Г-1" className={field} />
            </label>
            <label className={label}>
              Варіант (необовʼязково)
              <input name="variant_label" defaultValue={product?.variant_label ?? ""} maxLength={40} placeholder="Наприклад: 10 кг" className={field} />
            </label>
          </div>
        </div>
        <label className={`${label} md:col-span-2`}>
          Короткий опис під назвою
          <input name="tagline" defaultValue={base?.tagline ?? ""} maxLength={200} className={field} />
        </label>
        <div className="md:col-span-2">
          <RichTextEditor name="description" initial={base?.description} label="Повний опис (жирний, курсив, підкреслений, списки)" />
        </div>
        <label className={label}>
          Кольори (необовʼязково)
          <input name="colors" defaultValue={base?.colors?.join(", ") ?? ""} placeholder="#171717, #e9e1d6" className={field} />
        </label>
        {/* Порядок is set by dragging in the «Товари» list; a new variant keeps its sibling's place. */}
        {!product && prefill?.sort_order != null && <input type="hidden" name="sort_order" value={prefill.sort_order} />}
      </div>

      <fieldset>
        <legend className="text-[15px]">Характеристики</legend>
        <p className="mt-1 text-[12px] text-muted">Показуються таблицею під описом (наприклад: Вага — 213 г). До 45 рядків.</p>
        <ul className="mt-3 space-y-2">
          {specs.map((row, i) => (
            <li key={i} className="grid gap-2 md:grid-cols-[1fr_1.4fr_auto]">
              <input
                aria-label={`Назва характеристики ${i + 1}`}
                value={row.name}
                maxLength={80}
                placeholder="Назва"
                onChange={(e) => setSpecs((prev) => prev.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                className="h-11 rounded-[4px] border border-line bg-white px-3 text-[14px]"
              />
              <input
                aria-label={`Значення ${i + 1}`}
                value={row.value}
                maxLength={300}
                placeholder="Значення"
                onChange={(e) => setSpecs((prev) => prev.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                className="h-11 rounded-[4px] border border-line bg-white px-3 text-[14px]"
              />
              <button type="button" onClick={() => setSpecs((prev) => prev.filter((_, j) => j !== i))} className="text-[12px] text-red underline underline-offset-4">
                Видалити
              </button>
            </li>
          ))}
        </ul>
        {specs.length < 45 && (
          <button type="button" onClick={() => setSpecs((prev) => [...prev, { name: "", value: "" }])} className="mt-3 rounded-[4px] border border-graphite px-4 py-2.5 text-[13px]">
            + Додати характеристику
          </button>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-[15px]">Фото</legend>
        <p className="mt-1 text-[12px] text-muted">Перше фото головне. Квадратні фото на білому тлі виглядають найкраще.</p>
        <ul className="mt-3 flex flex-wrap gap-3">
          {images.map((src, i) => (
            <li key={src} className="w-28">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="size-28 rounded-[4px] border border-line bg-white object-contain" />
                <button
                  type="button"
                  aria-label="Видалити фото"
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                  className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white shadow-sm"
                >
                  <X size={14} />
                </button>
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded-full bg-red px-2 py-0.5 text-[10px] text-white">Головне</span>
                )}
              </div>
              <div className="mt-1 flex justify-center gap-2">
                <button type="button" aria-label="Лівіше" disabled={i === 0} onClick={() => move(i, -1)} className="disabled:opacity-30">
                  <ChevronLeft size={18} />
                </button>
                <button type="button" aria-label="Правіше" disabled={i === images.length - 1} onClick={() => move(i, 1)} className="disabled:opacity-30">
                  <ChevronRight size={18} />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <label className="mt-4 inline-block cursor-pointer rounded-[4px] border border-graphite px-5 py-3 text-[14px]">
          {uploading ? "Завантажуємо…" : "+ Завантажити фото"}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={(e) => {
              upload(e.target.files);
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>
        <p role="alert" className="mt-2 min-h-5 text-[13px] text-red">{uploadError}</p>
      </fieldset>

      <VideoFields video={product?.video} folder={/^[a-z0-9-]+$/.test(slug) && slug ? slug : "misc"} onBusy={setVideoBusy} />

      <SupplyFields supply={supply} />

      <fieldset className="space-y-3">
        <label className="flex items-center gap-3 text-[14px]">
          <input type="checkbox" name="is_published" defaultChecked={product?.is_published ?? true} className="size-4 accent-[#b60016]" />
          Опубліковано (видно на сайті)
        </label>
        <label className="flex items-center gap-3 text-[14px]">
          <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured ?? false} className="size-4 accent-[#b60016]" />
          Показувати у слайдері «Популярні товари» на головній
        </label>
        <label className="flex items-start gap-3 text-[14px]">
          <input type="checkbox" name="mono_parts" defaultChecked={product?.mono_parts ?? false} className="mt-0.5 size-4 accent-[#b60016]" />
          <span>
            З розтермінуванням від monobank
            <span className="block text-[12px] text-muted">
              На картці товару з’явиться значок «Покупка частинами». Для товарів дорожче 3000 грн.
            </span>
          </span>
        </label>
      </fieldset>

      <div>
        <p role="alert" className="min-h-5 text-[13px] text-red">{state.error}</p>
        <button
          type="submit"
          disabled={pending || uploading || videoBusy}
          className="mt-2 rounded-[4px] bg-red px-8 py-4 text-[15px] font-medium text-white disabled:opacity-60"
        >
          {pending ? "Зберігаємо…" : "Зберегти"}
        </button>
      </div>
    </form>
  );
}

// «Пластинка»: the vinyl card fields (src/lib/vinyl.ts). All optional; an empty one is not shown on the site.
function VinylFields({ vinyl }: { vinyl?: VinylInfo | null }) {
  const v = vinyl ?? {};
  const input = (key: keyof VinylInfo, title: string, placeholder = "", type = "text") => (
    <label className={label}>
      {title}
      <input name={`vinyl_${key}`} type={type} defaultValue={v[key] ?? ""} placeholder={placeholder} className={field} />
    </label>
  );
  return (
    <fieldset className="grid gap-4 rounded-[6px] bg-white p-4 md:col-span-2 md:grid-cols-2">
      <legend className="px-1 text-[13px] font-medium">Пластинка (необовʼязково, порожні поля не показуються)</legend>
      {input("original_year", "Рік оригіналу", "1985", "number")}
      {input("press_year", "Рік цього пресу", "2020", "number")}
      {input("press_country", "Країна пресу", "Нідерланди")}
      {input("label", "Лейбл", "Vertigo")}
      {input("catalog_no", "Каталожний №", "0602508771414")}
      {input("weight", "Вага", "180 г")}
      {input("color", "Колір вінілу", "Чорний")}
      {input("condition", "Стан", "New, Sealed")}
      <label className={`${label} md:col-span-2`}>
        Кому підійде
        <textarea name="vinyl_for_whom" rows={3} defaultValue={v.for_whom ?? ""} placeholder="Тим, хто…" className={area} />
      </label>
      <label className={`${label} md:col-span-2`}>
        Треклист (одна доріжка в рядку)
        <textarea name="vinyl_tracklist" rows={6} defaultValue={v.tracklist ?? ""} placeholder={"A1 So Far Away\nA2 Money for Nothing"} className={area} />
      </label>
      <label className={label}>
        Spotify: посилання на альбом
        <input name="vinyl_spotify_url" type="url" defaultValue={v.spotify_url ?? ""} placeholder="https://open.spotify.com/album/…" className={field} />
        <span className="mt-1 block text-[12px] text-muted">На сторінці буде офіційний плеєр Spotify. Власні аудіо-фрагменти не завантажуємо.</span>
      </label>
      <label className={label}>
        Настрій «Жереба»
        <select name="vinyl_mood" defaultValue={v.mood ?? ""} className={field}>
          <option value="">Без настрою</option>
          {vinylMoods.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </label>
    </fieldset>
  );
}

// «Закупівля»: only admins see it (separate table, src/lib/product-supply.ts). Never shown on the site.
function SupplyFields({ supply }: { supply?: ProductSupply | null }) {
  const s = supply ?? {};
  return (
    <fieldset className="grid gap-4 rounded-[6px] border border-dashed border-line p-4 md:grid-cols-2">
      <legend className="px-1 text-[15px]">Закупівля (бачите лише ви, на сайті не показується)</legend>
      <label className={label}>
        Постачальник
        <input name="supply_supplier" defaultValue={s.supplier ?? ""} maxLength={80} placeholder="Muziker" className={field} />
      </label>
      <label className={label}>
        Артикул постачальника
        <input name="supply_supplier_sku" defaultValue={s.supplier_sku ?? ""} maxLength={80} placeholder="1318205" className={field} />
      </label>
      <label className={label}>
        Штрихкод
        <input name="supply_barcode" inputMode="numeric" defaultValue={s.barcode ?? ""} maxLength={20} placeholder="0199584721910" className={field} />
      </label>
      <label className={label}>
        Ціна закупівлі, грн
        <input name="supply_buy_price_uah" type="number" min={0} step={1} defaultValue={s.buy_price_uah ?? ""} className={field} />
      </label>
      <label className={`${label} md:col-span-2`}>
        Посилання на товар у постачальника
        <input name="supply_supplier_url" type="url" defaultValue={s.supplier_url ?? ""} placeholder="https://www.muziker.ua/…" className={field} />
        {s.supplier_url && (
          <a href={s.supplier_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[12px] text-red underline underline-offset-4">
            Відкрити у постачальника ↗
          </a>
        )}
      </label>
    </fieldset>
  );
}
