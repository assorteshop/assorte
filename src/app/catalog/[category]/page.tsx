import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";
import { SectionStrip } from "@/components/catalog/StripBanner";
import { SiteShell } from "@/components/SiteShell";
import { shownCategories, getShownCategory } from "@/lib/categories";

export function generateStaticParams() {
  return shownCategories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata(
  props: PageProps<"/catalog/[category]">,
): Promise<Metadata> {
  const category = getShownCategory((await props.params).category);
  return { title: category ? `${category.name} — ASSORTE` : "Каталог — ASSORTE" };
}

async function Content(props: PageProps<"/catalog/[category]">) {
  const category = getShownCategory((await props.params).category);
  if (!category) notFound();
  return <CatalogView category={category.slug} />;
}

async function Strip(props: PageProps<"/catalog/[category]">) {
  const category = getShownCategory((await props.params).category);
  return category ? <SectionStrip category={category.slug} /> : null;
}

export default function CategoryPage(props: PageProps<"/catalog/[category]">) {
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
