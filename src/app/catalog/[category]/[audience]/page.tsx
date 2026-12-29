import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";
import { SectionStrip } from "@/components/catalog/StripBanner";
import { SiteShell } from "@/components/SiteShell";
import { shownCategories, getShownCategory, getShownGroup, pageGroupsOf } from "@/lib/categories";

// Level-1 sub-section pages: /catalog/watches/men, /women, /kids; /catalog/touch/bags, /gloves.
export function generateStaticParams() {
  return shownCategories.flatMap((c) => pageGroupsOf(c.slug).map((g) => ({ category: c.slug, audience: g.slug })));
}

async function resolve(props: PageProps<"/catalog/[category]/[audience]">) {
  const params = await props.params;
  const category = getShownCategory(params.category);
  const audience = category ? getShownGroup(category.slug, params.audience) : undefined;
  return category && audience ? { category, audience } : null;
}

export async function generateMetadata(props: PageProps<"/catalog/[category]/[audience]">): Promise<Metadata> {
  const found = await resolve(props);
  return {
    title: found ? `${found.category.name} · ${found.audience.name} — ASSORTE` : "Каталог — ASSORTE",
    alternates: found ? { canonical: `/catalog/${found.category.slug}/${found.audience.slug}` } : undefined,
  };
}

async function Content(props: PageProps<"/catalog/[category]/[audience]">) {
  const found = await resolve(props);
  if (!found) notFound();
  return <CatalogView category={found.category.slug} audience={found.audience.slug} />;
}

async function Strip(props: PageProps<"/catalog/[category]/[audience]">) {
  const category = getShownCategory((await props.params).category);
  return category ? <SectionStrip category={category.slug} /> : null;
}

export default function AudiencePage(props: PageProps<"/catalog/[category]/[audience]">) {
  return (
    <SiteShell
      top={
        <Suspense fallback={null}>
          <Strip {...props} />
        </Suspense>
      }
    >
      <Suspense fallback={<div className="h-[600px]" aria-hidden />}>
        <Content {...props} />
      </Suspense>
    </SiteShell>
  );
}
