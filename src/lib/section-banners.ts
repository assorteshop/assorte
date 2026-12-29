// Advertising places on a section page (29.12.2026, «Аромат» first): a thin strip above the whole page,
// a slider between the brand buttons and the products, and a small banner under the menu on the left.
// Slides and the side banner are just products: the clip, name and price come from the product itself.
// Stored as one JSON row of site_settings, key `banners_<section>` (supabase/migration-section-banners.sql).

export type SectionBanners = { strip: { text: string; href: string }; slides: string[]; side: string };

export const MAX_SLIDES = 8;
export const STRIP_MAX = 90;
export const noBanners: SectionBanners = { strip: { text: "", href: "" }, slides: [], side: "" };

export const bannersKey = (category: string) => `banners_${category}`;

const slugOk = (s: unknown): s is string => typeof s === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) && s.length <= 80;
const hrefOk = (h: string) => h === "" || (h.length <= 200 && /^\/(?!\/)[\w\-/]*$/.test(h));

/** What is stored → banners. Anything unreadable simply shows no banner. */
export function readBanners(value: string | null | undefined): SectionBanners {
  try {
    const v = JSON.parse(value || "{}");
    const text = typeof v?.strip?.text === "string" ? v.strip.text.trim() : "";
    const href = typeof v?.strip?.href === "string" && hrefOk(v.strip.href) ? v.strip.href : "";
    return {
      strip: { text, href },
      slides: Array.isArray(v?.slides) ? v.slides.filter(slugOk).slice(0, MAX_SLIDES) : [],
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
  const slides = form.getAll("slide").map(String).filter(Boolean);
  const side = String(form.get("side") ?? "");
  if (text.length > STRIP_MAX) return { error: `Текст смужки: до ${STRIP_MAX} символів.` };
  if (!hrefOk(href)) return { error: "Оберіть зі списку, куди веде смужка." };
  if (slides.length > MAX_SLIDES) return { error: `У слайдері може бути до ${MAX_SLIDES} товарів.` };
  if (new Set(slides).size !== slides.length) return { error: "Один товар стоїть у слайдері двічі." };
  if (!slides.every(slugOk) || (side && !slugOk(side))) return { error: "Оберіть товари зі списку." };
  return { value: { strip: { text, href }, slides, side } };
}
