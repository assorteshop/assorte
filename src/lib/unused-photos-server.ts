import type { SupabaseClient } from "@supabase/supabase-js";
import { findUnused, type StoredFile } from "./unused-photos";

const BUCKET = "products";
const PAGE = 1000;

// Every table whose text can hold a photo address, with a column to page by.
const TABLES = [
  ["products", "id"],
  ["product_supply", "product_id"],
  ["articles", "id"],
  ["article_private", "article_id"],
  ["home_banners", "slot"],
  ["product_reviews", "id"],
  ["orders", "id"],
  ["order_items", "id"],
] as const;

/**
 * All stored photos and those nothing uses. Call only after requireAdmin(): a visitor does not see
 * drafts, and their photos would look unused. Any failed read throws, so nothing is judged by half the data.
 */
export async function scanPhotos(supabase: SupabaseClient) {
  // Files first, texts second: a photo saved in between is already in the texts.
  const files: StoredFile[] = [];
  for (let cursor: string | undefined; ; ) {
    const { data, error } = await supabase.storage.from(BUCKET).listV2({ limit: PAGE, cursor });
    if (error || !data) throw new Error(`Не вдалося прочитати сховище: ${error?.message ?? "немає даних"}`);
    for (const o of data.objects) files.push({ name: o.key ?? o.name, size: Number(o.metadata?.size ?? 0), createdAt: o.created_at });
    if (!data.hasNext) break;
    if (!data.nextCursor || data.nextCursor === cursor) throw new Error("Сховище віддало не весь список. Спробуйте ще раз.");
    cursor = data.nextCursor;
  }

  const read = async ([table, key]: (typeof TABLES)[number]) => {
    const texts: string[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await supabase.from(table).select("*").order(key).range(from, from + PAGE - 1);
      if (error) throw new Error(`Не вдалося прочитати «${table}»: ${error.message}`);
      texts.push(...data.map((row) => JSON.stringify(row)));
      if (data.length < PAGE) break;
    }
    if (table === "products" && !texts.length) throw new Error("Список товарів порожній, тому нічого не видаляємо.");
    return texts;
  };
  const settings = supabase.from("site_settings").select("*").then(({ data, error }) => {
    if (error) throw new Error(`Не вдалося прочитати налаштування: ${error.message}`);
    return [JSON.stringify(data)];
  });
  const texts = (await Promise.all([...TABLES.map(read), settings])).flat();
  return { files, unused: findUnused(files, texts) };
}

/** Deletes up to `limit` unused photos for good, checked again right before deleting. */
export async function removeUnusedBatch(supabase: SupabaseClient, limit = 500) {
  const { unused } = await scanPhotos(supabase);
  const batch = unused.slice(0, limit);
  if (!batch.length) return { removed: 0, left: 0 };
  const { data, error } = await supabase.storage.from(BUCKET).remove(batch.map((f) => f.name));
  if (error) throw new Error(`Не вдалося видалити: ${error.message}`);
  if (!data?.length) throw new Error("Сховище не видалило жодного файлу. Вийдіть з адмінки, увійдіть знову і повторіть.");
  return { removed: data.length, left: unused.length - data.length };
}
