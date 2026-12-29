import Link from "next/link";
import { Suspense } from "react";
import { groupByCategory } from "@/lib/catalog-groups";
import type { ProductCardData } from "@/lib/products";
import { ShowcaseCard } from "./ShowcaseCard";
import { getCategory, getGroup, hasSubsections, type Audience, type CategorySlug } from "@/lib/categories";
import { getProducts, getProductsBySlugs, isZherebLive } from "@/lib/products";
import { getSectionBanners } from "@/lib/section-banners-server";
import { AdSlider } from "./AdSlider";
import { SideBanner } from "./SideBanner";
import { ArticleCardView } from "@/components/blog/ArticleCardView";
import { getArticlesByCategory } from "@/lib/articles";
import { CatalogGrid } from "./CatalogGrid";
import { CatalogPills, CatalogSideNav } from "./CatalogNav";
import { SearchBox } from "./SearchBox";

// «Усі товари»: section by section (a few from each, «Продовжити в «…» →» leads into the section).
function Grouped({ products }: { products: ProductCardData[] }) {
  const groups = groupByCategory(products);
  if (groups.length === 0) return <p className="py-16 text-muted">Тут скоро з’являться товари.</p>;
  return (
    <div className="space-y-16 md:space-y-20">
      {groups.map(({ category, products: some }, gi) => (
        <section key={category.slug} aria-labelledby={`sec-${category.slug}`}>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-line pb-3">
            <h2 id={`sec-${category.slug}`} className="font-heading text-[26px] font-bold leading-tight tracking-[-0.01em] md:text-[32px]">
              <Link href={`/catalog/${category.slug}`} className="hover:text-red">
                {category.name}
              </Link>
              {category.caption && <span className="ml-3 text-[15px] font-normal text-muted md:text-[17px]">{category.caption}</span>}
            </h2>
            <Link href={`/catalog/${category.slug}`} className="shrink-0 whitespace-nowrap text-[15px] font-medium text-red hover:underline">
              Продовжити в «{category.name}» →
            </Link>
          </div>
          <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
            {some.map((p, i) => (
              <ShowcaseCard key={p.id} product={p} priority={gi === 0 && i < 3} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

async function Grid({ category, audience }: { category?: CategorySlug; audience?: Audience }) {
  const [products, zherebOn] = await Promise.all([getProducts(category, audience), isZherebLive()]);
  if (!category) return <Grouped products={products} />;
  const ads = await getProductsBySlugs((await getSectionBanners(category)).slides);
  // «Для чоловіків» does not advertise a women's perfume, and the other way round.
  const slides = ads.filter((p) => !audience || p.category !== category || p.audience === audience);
  return (
    <CatalogGrid
      products={products}
      category={category}
      group={audience}
      withTypes={hasSubsections(category)}
      zherebOn={zherebOn}
      banner={slides.length > 0 && <AdSlider products={slides} />}
    />
  );
}

async function Side({ category, className }: { category: CategorySlug; className: string }) {
  const { side } = await getSectionBanners(category);
  const [product] = side ? await getProductsBySlugs([side]) : [];
  return product ? <SideBanner product={product} className={className} /> : null;
}

async function CategoryArticles({ category }: { category: CategorySlug }) {
  const articles = await getArticlesByCategory(category);
  if (articles.length === 0) return null;
  return (
    <section className="mt-20 border-t border-line pt-10">
      <h2 className="text-[26px] md:text-[32px]">Корисні статті</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {articles.map((a) => (
          <ArticleCardView key={a.id} article={a} />
        ))}
      </div>
    </section>
  );
}

// The catalogue: on a computer the categories stand in a quiet column on the left and the
// products on the right; on a phone the categories are pills above. Only the title, no extra text.
export function CatalogView({ category, audience }: { category?: CategorySlug; audience?: Audience }) {
  const current = category ? getCategory(category) : undefined;
  const who = audience ? getGroup(category, audience) : undefined;
  // 24.12.2026: a quiet title like the product window: a small red line (section · caption) and the
  // page name in medium weight, instead of one heavy bold «Звук · Вініл».
  const eyebrow = current ? [current.name, current.caption].filter(Boolean).join(" · ") : "Каталог";
  const title = who ? who.name : current ? current.name : "Усі товари";

  return (
    <section className="mx-auto max-w-[1440px] px-5 py-8 md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-12 md:px-8 md:py-14 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-16">
      <aside className="hidden md:block">
        <div className="sticky top-24">
          <CatalogSideNav active={category} audience={audience} />
          {category && (
            <Suspense fallback={null}>
              <Side category={category} className="mt-7" />
            </Suspense>
          )}
        </div>
      </aside>
      <div>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-red md:text-[12px]">{eyebrow}</p>
            <h1 className="mt-2 font-heading text-[32px] font-medium leading-[1.1] tracking-[-0.02em] md:text-[42px]">{title}</h1>
          </div>
          <div className="lg:w-[340px]">
            <SearchBox id="catalog-q" />
          </div>
        </div>
        <div className="mt-6">
          <CatalogPills active={category} audience={audience} />
        </div>
        <div className="mt-8 md:mt-10">
          <Suspense fallback={<div className="h-[520px]" aria-hidden />}>
            <Grid category={category} audience={audience} />
          </Suspense>
        </div>
        {category && (
          <Suspense fallback={null}>
            <Side category={category} className="mt-14 md:hidden" />
          </Suspense>
        )}
        {category && (
          <Suspense fallback={null}>
            <CategoryArticles category={category} />
          </Suspense>
        )}
      </div>
    </section>
  );
}
