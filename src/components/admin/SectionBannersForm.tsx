"use client";

import { useActionState, useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { saveSectionBanners, type FormState } from "@/app/admin/actions";
import { VIDEO_MAX_MB } from "@/lib/product-video";
import { BANNER_FOLDER, bannerPath, bannerUrl, MAX_SLIDES, STRIP_MAX, type BannerSlide, type SectionBanners } from "@/lib/section-banners";
import { uploadImage, uploadVideo } from "@/lib/upload";
import { lastFrame } from "./VideoFields";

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
  const [stripPicture, setStripPicture] = useState(banners.strip.picture);
  const [stripPhone, setStripPhone] = useState(banners.strip.phone);
  const [side, setSide] = useState(banners.side);
  const [slides, setSlides] = useState(() => banners.slides.map((s, id) => ({ ...s, id })));
  const [nextId, setNextId] = useState(banners.slides.length);
  const [busy, setBusy] = useState(0);
  const change = (id: number, part: Partial<BannerSlide>) => setSlides((prev) => prev.map((x) => (x.id === id ? { ...x, ...part } : x)));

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
        <p className="text-[13px] text-muted">JPG, PNG або WebP. Якщо є лише одне фото, воно показується всюди, але може обрізатися. Без фото буде текст на червоному.</p>
        <input type="hidden" name="strip_picture" value={stripPicture} />
        <input type="hidden" name="strip_phone" value={stripPhone} />
        <div>
          <p className="mb-2 text-[13px] font-medium">Для комп’ютера: 2560×76</p>
          <SlideMedia photoAspect="aspect-[2560/76]" slide={{ clip: "", picture: stripPicture }} onChange={(m) => setStripPicture(m.picture)} onBusy={(on) => setBusy((n) => n + (on ? 1 : -1))} />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium">Для телефона: 1500×152</p>
          <SlideMedia photoAspect="aspect-[1500/152] max-w-[460px]" slide={{ clip: "", picture: stripPhone }} onChange={(m) => setStripPhone(m.picture)} onBusy={(on) => setBusy((n) => n + (on ? 1 : -1))} />
        </div>
        <label className="block text-[13px]">
          {stripPicture || stripPhone ? "Опис фото для пошуковиків (на смужці його не видно)" : "Текст (якщо немає ні тексту, ні фото, смужки не буде)"}
          <input name="strip_text" value={text} onChange={(e) => setText(e.target.value)} maxLength={STRIP_MAX} className={`mt-1.5 ${field}`} />
        </label>
        <label className="block text-[13px]">
          Куди веде
          <select name="strip_href" value={href} onChange={(e) => setHref(e.target.value)} className={`mt-1.5 ${field}`}>
            <option value="">Нікуди, без посилання</option>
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
          Широкий ролик або картинка на весь банер: 1840×800, MP4 до {VIDEO_MAX_MB} МБ, без звуку, 8–10 секунд. Внизу зліва стоїть кнопка «Детальніше», вона веде
          на обраний товар: лишіть там вільне місце. Поки широкого ролика немає, показується квадратний ролик або фото товару. На телефоні грає
          квадратний ролик товару (▶ у списку), а якщо його немає — широкий. На сторінках підрозділів (наприклад «Чоловікам») видно лише відповідні товари.
        </p>
        <input type="hidden" name="slides" value={JSON.stringify(slides.map(({ product, clip, picture }) => ({ product, clip, picture })))} />
        <ul className="space-y-3">
          {slides.map((s, i) => (
            <li key={s.id} className="rounded-[4px] border border-line p-3">
              <div className="flex items-center gap-2">
              <span className="w-5 text-[13px] text-muted">{i + 1}</span>
              <select
                aria-label={`Товар банера ${i + 1}`}
                value={s.product}
                onChange={(e) => change(s.id, { product: e.target.value })}
                className={field}
              >
                <option value="">Оберіть товар…</option>
                {options(s.product)}
              </select>
              <button type="button" aria-label="Вище" disabled={i === 0} onClick={() => move(i, -1)} className={icon}><ChevronUp size={16} /></button>
              <button type="button" aria-label="Нижче" disabled={i === slides.length - 1} onClick={() => move(i, 1)} className={icon}><ChevronDown size={16} /></button>
              <button type="button" aria-label="Прибрати банер" onClick={() => setSlides((prev) => prev.filter((x) => x.id !== s.id))} className={icon}><X size={16} /></button>
              </div>
              <SlideMedia slide={s} onChange={(part) => change(s.id, part)} onBusy={(on) => setBusy((n) => n + (on ? 1 : -1))} />
            </li>
          ))}
        </ul>
        {slides.length < MAX_SLIDES && (
          <button
            type="button"
            onClick={() => {
              setSlides((prev) => [...prev, { id: nextId, product: "", clip: "", picture: "" }]);
              setNextId(nextId + 1);
            }}
            className="rounded-[4px] border border-graphite px-4 py-2.5 text-[13px]"
          >
            + Додати банер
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
        <button type="submit" disabled={pending || busy > 0} className="mt-2 rounded-[4px] bg-red px-8 py-4 text-[15px] font-medium text-white disabled:opacity-60">
          {pending ? "Зберігаємо…" : "Зберегти"}
        </button>
      </div>
    </form>
  );
}

/** The banner's own file: a clip (with a still picture, chosen or taken from the last frame) or just a picture. */
function SlideMedia({
  slide,
  onChange,
  onBusy,
  photoAspect,
}: {
  slide: Pick<BannerSlide, "clip" | "picture">;
  onChange: (media: Pick<BannerSlide, "clip" | "picture">) => void;
  onBusy: (on: boolean) => void;
  /** The thin strip takes a photo only; its shape in the preview. */
  photoAspect?: string;
}) {
  const pictureOnly = Boolean(photoAspect);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const has = slide.clip || slide.picture;

  const add = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    const movie = pictureOnly ? undefined : files.find((f) => f.type.startsWith("video/"));
    const image = files.find((f) => f.type.startsWith("image/"));
    setError("");
    if (pictureOnly && !image) return setError("Для смужки потрібне фото: JPG, PNG або WebP.");
    setBusy(true);
    onBusy(true);
    try {
      const frame = movie ? await lastFrame(movie) : null;
      const clip = movie ? bannerPath(await uploadVideo(movie, BANNER_FOLDER)) : "";
      const still = image ?? frame;
      const picture = still ? bannerPath(await uploadImage(still, BANNER_FOLDER)) : "";
      onChange({ clip, picture });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не вдалося завантажити.");
    }
    setBusy(false);
    onBusy(false);
  };

  return (
    <div className={pictureOnly ? "" : "mt-3 pl-7"}>
      {has && (
        <div className={`mb-3 ${pictureOnly ? "" : "max-w-[460px]"}`}>
          {slide.clip ? (
            <video key={slide.clip} src={bannerUrl(slide.clip)} poster={slide.picture ? bannerUrl(slide.picture) : undefined} muted loop playsInline controls preload="none" className="aspect-[23/10] w-full rounded-[4px] border border-line bg-white object-cover" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={bannerUrl(slide.picture)} alt="" className={`${photoAspect ?? "aspect-[23/10]"} w-full rounded-[4px] border border-line bg-white object-cover`} />
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-block cursor-pointer rounded-[4px] border border-graphite px-4 py-2.5 text-[13px]">
          {busy ? "Завантажуємо…" : has ? (pictureOnly ? "Замінити фото" : "Замінити рекламу") : pictureOnly ? "+ Завантажити фото" : "+ Завантажити рекламу (відео або фото)"}
          <input
            type="file"
            accept={`${pictureOnly ? "" : "video/mp4,"}image/jpeg,image/png,image/webp`}
            multiple={!pictureOnly}
            disabled={busy}
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
            className="sr-only"
          />
        </label>
        {has && !busy && (
          <button type="button" onClick={() => onChange({ clip: "", picture: "" })} className="text-[12px] text-red underline underline-offset-4">
            {pictureOnly ? "Прибрати фото" : "Прибрати рекламу"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] text-red">{error}</p>}
    </div>
  );
}
