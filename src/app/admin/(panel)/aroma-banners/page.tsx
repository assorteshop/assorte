import { SectionBannersForm } from "@/components/admin/SectionBannersForm";
import { shownCategories, shownGroupsOf } from "@/lib/categories";
import { bannersKey, readBanners } from "@/lib/section-banners";
import { requireAdmin } from "@/lib/supabase-server";

export default async function AdminAromaBanners() {
  const { supabase } = await requireAdmin();
  const [{ data: row }, { data: products }] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", bannersKey("aroma")).maybeSingle(),
    // All the perfumes, and any other product that has an advertising clip.
    supabase
      .from("products")
      .select("slug, name, variant_label, video")
      .eq("is_published", true)
      .or("category.eq.aroma,video.not.is.null")
      .order("name")
      .limit(1000),
  ]);

  const options = (products ?? [])
    .map((p) => ({ slug: p.slug as string, clip: Boolean(p.video), label: `${p.video ? "▶ " : ""}${p.name}${p.variant_label ? ` — ${p.variant_label}` : ""}` }))
    .sort((a, b) => Number(b.clip) - Number(a.clip));
  const pages = [
    ...shownGroupsOf("aroma").map((g) => ({ href: `/catalog/aroma/${g.slug}`, label: `Аромат · ${g.name}` })),
    ...shownCategories.map((c) => ({ href: `/catalog/${c.slug}`, label: c.name })),
    { href: "/new", label: "Новинки" },
  ];

  return (
    <>
      <h1 className="text-[28px]">Реклама в «Ароматі»</h1>
      <p className="mt-2 max-w-[640px] text-[13px] leading-relaxed text-muted">Три рекламні місця на сторінці «Аромат». Порожнє місце на сайті не показується.</p>
      <SectionBannersForm category="aroma" banners={readBanners(row?.value)} products={options} pages={pages} />
    </>
  );
}
