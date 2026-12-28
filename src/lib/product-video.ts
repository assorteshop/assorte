// The advertising clip of a product (28.12.2026): one optional JSON column `video` on products
// (supabase/migration-product-video.sql). Shown instead of the photo in «Популярні товари» and
// second in the product gallery. The price is often drawn inside the clip and cannot change by itself,
// so the clip is shown only while `price` is empty or equals what the customer pays now.

export type ProductVideo = { url: string; poster: string | null; price: number | null };

export const VIDEO_MAX_MB = 3;

type WithVideo = { price_uah: number; video?: ProductVideo | null };

/** The clip to show, or null: no clip, or the price inside it is out of date. */
export function shownVideo(p: WithVideo): ProductVideo | null {
  const v = p.video;
  if (!v?.url) return null;
  return v.price == null || Number(v.price) === Number(p.price_uah) ? v : null;
}

const okUrl = (u: string) => u.length <= 500 && u.startsWith("https://");

/** Admin form → the `video` column; no clip = null. */
export function parseVideoForm(text: (key: string) => string): { value: ProductVideo | null } | { error: string } {
  const url = text("video_url");
  if (!url) return { value: null };
  const poster = text("video_poster");
  if (!okUrl(url) || (poster && !okUrl(poster))) return { error: "Не вдалося прочитати відео. Завантажте його ще раз." };
  const priceText = text("video_price").replace(/\s/g, "");
  const price = priceText ? Number(priceText) : null;
  if (price !== null && (!Number.isInteger(price) || price < 0)) return { error: "Ціна у відео має бути цілим числом у гривнях." };
  return { value: { url, poster: poster || null, price } };
}
