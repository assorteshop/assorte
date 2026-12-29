"use client";

import { useActionState, useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { saveSectionBanners, type FormState } from "@/app/admin/actions";
import { MAX_SLIDES, STRIP_MAX, type SectionBanners } from "@/lib/section-banners";

export type BannerProduct = { slug: string; label: string };

const initial: FormState = { error: null };
const field = "h-12 w-full min-w-0 rounded-[4px] border border-line bg-white px-4 text-[14px]";
const box = "space-y-4 rounded-[6px] bg-white p-5";
const icon = "grid size-9 shrink-0 place-items-center rounded-full border border-line disabled:opacity-30";

export function SectionBannersForm({ category, banners, products, pages }: { category: string; banners: SectionBanners; products: BannerProduct[]; pages: { href: string; label: string }[] }) {
  const [state, action, pending] = useActionState(saveSectionBanners, initial);
  const [submitted, setSubmitted] = useState(false);
  // Controlled, so a refused save keeps what was typed.
  const [text, setText] = useState(banners.strip.text);
  const [href, setHref] = useState(banners.strip.href);
  const [side, setSide] = useState(banners.side);
  const [slides, setSlides] = useState(() => banners.slides.map((slug, id) => ({ id, slug })));
  const [nextId, setNextId] = useState(banners.slides.length);

  // A product hidden from the site since then stays visible here, so it can be replaced.
  const options = (value: string) => (
    <>
      {value && !products.some((p) => p.slug === value) && <option value={value}>Немає на сайті: {value}</option>}
      {products.map((p) => (
        <option key={p.slug} value={p.slug}>{p.label}</option>
      ))}
    </>
  );
  const move = (i: number, d: 1 | -1) =>
    setSlides((prev) => {
      const next = [...prev];
      [next[i], next[i + d]] = [next[i + d], next[i]];
      return next;
    });

  return (
    <form action={action} onSubmit={() => setSubmitted(true)} className="mt-6 space-y-6">
      <input type="hidden" name="category" value={category} />
      <fieldset className={box}>
        <legend className="px-1 text-[16px]">1. Вузька смужка над сторінкою</legend>
        <label className="block text-[13px]">
          Текст (порожньо — смужки немає)
          <input name="strip_text" value={text} onChange={(e) => setText(e.target.value)} maxLength={STRIP_MAX} className={`mt-1.5 ${field}`} />
        </label>
        <label className="block text-[13px]">
          Куди веде
          <select name="strip_href" value={href} onChange={(e) => setHref(e.target.value)} className={`mt-1.5 ${field}`}>
            <option value="">Нікуди, лише текст</option>
            <optgroup label="Сторінки">
              {pages.map((p) => (
                <option key={p.href} value={p.href}>{p.label}</option>
              ))}
            </optgroup>
            <optgroup label="Товари">
              {products.map((p) => (
                <option key={p.slug} value={`/products/${p.slug}`}>{p.label}</option>
              ))}
            </optgroup>
            {href && !pages.some((p) => p.href === href) && !products.some((p) => `/products/${p.slug}` === href) && <option value={href}>Немає на сайті: {href}</option>}
          </select>
        </label>
      </fieldset>

      <fieldset className={box}>
        <legend className="px-1 text-[16px]">2. Слайдер між брендами й товарами</legend>
        <p className="text-[13px] text-muted">
          Ролик, назва й ціна беруться з товару. Позначка ▶ — у товару є рекламне відео; без нього буде фото. На сторінках «Для чоловіків» і «Для жінок»
          показуються лише відповідні товари.
        </p>
        <ul className="space-y-2">
          {slides.map((s, i) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="w-5 text-[13px] text-muted">{i + 1}</span>
              <select
                name="slide"
                aria-label={`Слайд ${i + 1}`}
                value={s.slug}
                onChange={(e) => setSlides((prev) => prev.map((x) => (x.id === s.id ? { ...x, slug: e.target.value } : x)))}
                className={field}
              >
                <option value="">Оберіть товар…</option>
                {options(s.slug)}
              </select>
              <button type="button" aria-label="Вище" disabled={i === 0} onClick={() => move(i, -1)} className={icon}><ChevronUp size={16} /></button>
              <button type="button" aria-label="Нижче" disabled={i === slides.length - 1} onClick={() => move(i, 1)} className={icon}><ChevronDown size={16} /></button>
              <button type="button" aria-label="Прибрати слайд" onClick={() => setSlides((prev) => prev.filter((x) => x.id !== s.id))} className={icon}><X size={16} /></button>
            </li>
          ))}
        </ul>
        {slides.length < MAX_SLIDES && (
          <button
            type="button"
            onClick={() => {
              setSlides((prev) => [...prev, { id: nextId, slug: "" }]);
              setNextId(nextId + 1);
            }}
            className="rounded-[4px] border border-graphite px-4 py-2.5 text-[13px]"
          >
            + Додати слайд
          </button>
        )}
      </fieldset>

      <fieldset className={box}>
        <legend className="px-1 text-[16px]">3. Банер під меню зліва</legend>
        <select name="side" aria-label="Товар у банері зліва" value={side} onChange={(e) => setSide(e.target.value)} className={field}>
          <option value="">Немає банера</option>
          {options(side)}
        </select>
        <p className="text-[12px] text-muted">На телефоні меню зліва немає, тому цей банер стоїть після товарів.</p>
      </fieldset>

      <div>
        <p role="status" className={`min-h-5 text-[13px] ${state.error ? "text-red" : "text-muted"}`}>
          {state.error ?? (submitted && !pending ? "Збережено." : "")}
        </p>
        <button type="submit" disabled={pending} className="mt-2 rounded-[4px] bg-red px-8 py-4 text-[15px] font-medium text-white disabled:opacity-60">
          {pending ? "Зберігаємо…" : "Зберегти"}
        </button>
      </div>
    </form>
  );
}
