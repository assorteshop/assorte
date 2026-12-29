import { cacheLife, cacheTag } from "next/cache";
import type { CategorySlug } from "./categories";
import { bannersKey, noBanners, readBanners, type SectionBanners } from "./section-banners";
import { supabase } from "./supabase";

export async function getSectionBanners(category: CategorySlug): Promise<SectionBanners> {
  "use cache";
  cacheTag("settings");
  cacheLife({ stale: 30, revalidate: 60, expire: 3600 });
  if (!supabase) return noBanners;
  const { data, error } = await supabase.from("site_settings").select("value").eq("key", bannersKey(category)).maybeSingle();
  return error ? noBanners : readBanners(data?.value);
}
