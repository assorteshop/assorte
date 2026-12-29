// Advertising places on a section page (29.12.2026, «Аромат» first): a thin strip above the whole page,
// a slider between the brand buttons and the products, and a small banner under the menu on the left.
// A slide = the product it leads to + its own wide clip (or picture) made for this place.
// Stored as one JSON row of site_settings, key `banners_<section>` (supabase/migration-section-banners*.sql);
// files are kept as short paths inside the «products» storage to fit the row's length limit.

export type BannerSlide = { product: string; clip: string; picture: string };
import type { CategorySlug } from "./categories";

/** The thin strip: a picture, or just text on red. With a picture the text is only its description. */
export type BannerStrip = { text: string; href: string; picture: string; /** For phones. */ phone: string };
export type SectionBanners = { strip: BannerStrip; slides: BannerSlide[]; side: string };

/** Sections with banners and the founder's layout (centred name, menu level with the banner). A new one = one word here. */
export const adSections: CategorySlug[] = ["aroma", "watches", "sound", "touch", "gifts"];
export const adSection = (s: string | null | undefined) => adSections.find((x) => x === s);

export const MAX_SLIDES = 8;
export const STRIP_MAX = 90;
/** Folder of the banner files in the storage. */
export const BANNER_FOLDER = "banners";
export const noBanners: SectionBanners = { strip: { text: "", href: "", picture: "", phone: "" }, slides: [], side: "" };

export const bannersKey = (category: string) => `banners_${category}`;

const bucket = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/products/`;
export const bannerUrl = (path: string) => bucket() + path;
export const bannerPath = (url: string) => url.slice(url.lastIndexOf(`/${BANNER_FOLDER}/`) + 1);

const slugOk = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80;
const hrefOk = (h: string) => h === "" || (h.length <= 200 && /^\/(?!\/)[\w\-/]*$/.test(h));
const PICTURE = "jpe?g|png|webp";
const fileOk = (s: unknown, ext: string): s is string => typeof s === "string" && new RegExp(`^${BANNER_FOLDER}/[\\w-]+\\.(?:${ext})$`).test(s) && s.length <= 80;

function toSlide(v: unknown): BannerSlide | null {
  // The first version stored just the product address.
  const o = (typeof v === "string" ? { product: v } : v) as Partial<BannerSlide> | null;
  if (!o || !slugOk(o.product)) return null;
  return {
    product: o.product,
    clip: fileOk(o.clip, "mp4") ? o.clip : "",
    picture: fileOk(o.picture, PICTURE) ? o.picture : "",
  };
}

/** What is stored → banners. Anything unreadable simply shows no banner. */
export function readBanners(value: string | null | undefined): SectionBanners {
  try {
    const v = JSON.parse(value || "{}");
    const text = typeof v?.strip?.text === "string" ? v.strip.text.trim() : "";
    const href = typeof v?.strip?.href === "string" && hrefOk(v.strip.href) ? v.strip.href : "";
    const slides: unknown[] = Array.isArray(v?.slides) ? v.slides : [];
    return {
      strip: {
        text,
        href,
        picture: fileOk(v?.strip?.picture, PICTURE) ? v.strip.picture : "",
        phone: fileOk(v?.strip?.phone, PICTURE) ? v.strip.phone : "",
      },
      slides: slides.map(toSlide).filter((s) => s !== null).slice(0, MAX_SLIDES),
      side: slugOk(v?.side) ? v.side : "",
    };
  } catch {
    return noBanners;
  }
}

/** Admin form → what to store. */
export function parseBannersForm(form: FormData): { value: SectionBanners } | { error: string } {
  const text = String(form.get("strip_text") ?? "").trim().replace(/\s+/g, " ");
  const href = String(form.get("strip_href") ?? "").trim();
  const side = String(form.get("side") ?? "");
  const picture = String(form.get("strip_picture") ?? "");
  const phone = String(form.get("strip_phone") ?? "");
  if ([picture, phone].some((f) => f && !fileOk(f, PICTURE))) return { error: "Не вдалося прочитати фото смужки. Завантажте його ще раз." };
  if (text.length > STRIP_MAX) return { error: `Текст смужки: до ${STRIP_MAX} символів.` };
  if (!hrefOk(href)) return { error: "Оберіть зі списку, куди веде смужка." };
  if (side && !slugOk(side)) return { error: "Оберіть товар зі списку." };

  let raw: Partial<BannerSlide>[];
  try {
    const parsed = JSON.parse(String(form.get("slides") || "[]"));
    if (!Array.isArray(parsed)) throw new Error("bad");
    raw = parsed;
  } catch {
    return { error: "Не вдалося прочитати слайди. Оновіть сторінку." };
  }
  if (raw.some((s) => !s?.product && (s?.clip || s?.picture))) return { error: "Оберіть товар для кожного банера: туди веде кнопка «Детальніше»." };
  raw = raw.filter((s) => s?.product);
  if (raw.length > MAX_SLIDES) return { error: `У слайдері може бути до ${MAX_SLIDES} банерів.` };
  const slides: BannerSlide[] = [];
  for (const s of raw) {
    const slide = toSlide(s);
    // A file that did not pass must not vanish silently.
    if (!slide || slide.clip !== (s.clip ?? "") || slide.picture !== (s.picture ?? "")) return { error: "Не вдалося прочитати один із банерів. Завантажте його ще раз." };
    slides.push(slide);
  }
  return { value: { strip: { text, href, picture, phone }, slides, side } };
}
