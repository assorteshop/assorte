import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionBannersForm } from "@/components/admin/SectionBannersForm";
import { getCategory, shownCategories, shownGroupsOf } from "@/lib/categories";
import { adSection, adSections, bannersKey, readBanners } from "@/lib/section-banners";
import { withoutHiddenSections } from "@/lib/products";
import { requireAdmin } from "@/lib/supabase-server";

export default async function AdminSectionAds(props: PageProps<"/admin/ads/[section]">) {
  const { supabase } = await requireAdmin();
  const section = adSection((await props.params).section);
  if (!section) notFound();
  const name = getCategory(section)?.name ?? section;
  const [{ data: row }, { data: products }] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", bannersKey(section)).maybeSingle(),
    // The section's own products, and any other product that has an advertising clip.
    supabase
      .from("products")
      .select("slug, name, variant_label, video, category, audience")
      .eq("is_published", true)
      .or(`category.eq.${section},video.not.is.null`)
      .order("name")
      .limit(1000),
  ]);

  const options = withoutHiddenSections(products ?? [])
    .map((p) => ({ slug: p.slug as string, clip: Boolean(p.video), label: `${p.video ? "▶ " : ""}${p.name}${p.variant_label ? ` — ${p.variant_label}` : ""}` }))
    .sort((a, b) => Number(b.clip) - Number(a.clip));
  const pages = [
    ...shownGroupsOf(section).map((g) => ({ href: g.href ?? `/catalog/${section}/${g.slug}`, label: `${name} · ${g.name}` })),
    ...shownCategories.map((c) => ({ href: `/catalog/${c.slug}`, label: c.name })),
    { href: "/new", label: "Новинки" },
  ];

  return (
    <>
      <h1 className="text-[28px]">Реклама в розділах</h1>
      <nav aria-label="Розділ" className="mt-4 flex flex-wrap gap-2">
        {adSections.map((s) => (
          <Link
            key={s}
            href={`/admin/ads/${s}`}
            aria-current={s === section ? "page" : undefined}
            className={`rounded-full border px-5 py-2 text-[14px] ${s === section ? "border-graphite bg-graphite text-white" : "border-line bg-white hover:border-graphite"}`}
          >
            {getCategory(s)?.name}
          </Link>
        ))}
      </nav>
      <p className="mt-4 max-w-[640px] text-[13px] leading-relaxed text-muted">
        Три рекламні місця на сторінці «{name}». Порожнє місце на сайті не показується. Перед переходом до іншого розділу натисніть «Зберегти».
      </p>
      <SectionBannersForm key={section} category={section} banners={readBanners(row?.value)} products={options} pages={pages} />
    </>
  );
}
