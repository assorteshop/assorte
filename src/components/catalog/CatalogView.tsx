import Link from "next/link";
import { Search } from "lucide-react";
import { Suspense } from "react";
import { groupByCategory } from "@/lib/catalog-groups";
import type { ProductCardData } from "@/lib/products";
import { ShowcaseCard } from "./ShowcaseCard";
import { getCategory, getGroup, hasSubsections, type Audience, type CategorySlug } from "@/lib/categories";
import { getProducts, getProductsBySlugs, isZherebLive } from "@/lib/products";
import { shownVideo } from "@/lib/product-video";
import { bannerUrl } from "@/lib/section-banners";
import { getSectionBanners } from "@/lib/section-banners-server";
import { AdSlider, type AdSlide } from "./AdSlider";
import { SideBanner } from "./SideBanner";
import { ArticleCardView } from "@/components/blog/ArticleCardView";
import { getArticlesByCategory } from "@/lib/articles";
import { CatalogGrid } from "./CatalogGrid";
import { SIDE_GRID } from "./side-grid";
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

/** Sections laid out by the founder's sketch: centred name, full-width switches, the menu level with the banner. */
const sketched = (category?: CategorySlug) => category === "aroma";

async function Grid({ category, audience }: { category?: CategorySlug; audience?: Audience }) {
  const [products, zherebOn] = await Promise.all([getProducts(category, audience), isZherebLive()]);
  if (!category) return <Grouped products={products} />;
  const { slides } = await getSectionBanners(category);
  const advertised = await getProductsBySlugs(slides.map((s) => s.product));
  const ads = slides.flatMap(({ product, clip, picture }): AdSlide[] => {
    const p = advertised.find((x) => x.slug === product);
    // «Для чоловіків» does not advertise a women's perfume, and the other way round.
    if (!p || (audience && p.category === category && p.audience !== audience)) return [];
    const own = shownVideo(p);
    return [{
      href: `/products/${p.slug}`,
      name: p.name,
      wide: clip || picture ? { clip: clip ? bannerUrl(clip) : null, picture: picture ? bannerUrl(picture) : null } : null,
      square: { clip: own?.url ?? null, picture: own?.poster ?? p.image_url },
    }];
  });
  return (
    <CatalogGrid
      products={products}
      category={category}
      group={audience}
      withTypes={hasSubsections(category)}
      zherebOn={zherebOn}
      banner={ads.length > 0 && <AdSlider slides={ads} />}
      aside={sketched(category) && <SideMenu category={category} audience={audience} />}
    />
  );
}

async function Side({ category, className }: { category: CategorySlug; className: string }) {
  const { side } = await getSectionBanners(category);
  const [product] = side ? await getProductsBySlugs([side]) : [];
  return product ? <SideBanner product={product} className={className} /> : null;
}

function SideMenu({ category, audience }: { category?: CategorySlug; audience?: Audience }) {
  return (
    <div className="sticky top-24">
      <CatalogSideNav active={category} audience={audience} />
      {category && (
        <Suspense fallback={null}>
          <Side category={category} className="mt-7" />
        </Suspense>
      )}
    </div>
  );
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

  const shelves = (
    <Suspense fallback={<div className="h-[520px]" aria-hidden />}>
      <Grid category={category} audience={audience} />
    </Suspense>
  );
  const after = category && (
    <>
      <Suspense fallback={null}>
        <Side category={category} className="mt-14 md:hidden" />
      </Suspense>
      <Suspense fallback={null}>
        <CategoryArticles category={category} />
      </Suspense>
    </>
  );

  if (current && sketched(category)) {
    return (
      <section className="mx-auto max-w-[1440px] px-5 py-8 md:px-8 md:py-12">
        <div className="relative">
          <h1 className="text-center font-heading text-[34px] font-medium leading-[1.1] tracking-[-0.02em] md:text-[48px]">
            {current.name}
            {who && <span className="sr-only"> · {who.name}</span>}
          </h1>
          <Link href="/search" aria-label="Пошук товарів" className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full hover:text-red">
            <Search size={24} strokeWidth={1.5} />
          </Link>
        </div>
        <div className="mt-6 md:mt-8">
          <CatalogPills active={category} audience={audience} />
        </div>
        <div className="mt-6">{shelves}</div>
        {after}
      </section>
    );
  }

  return (
    <section className={`mx-auto max-w-[1440px] px-5 py-8 md:px-8 md:py-14 ${SIDE_GRID}`}>
      <aside className="hidden md:block">
        <SideMenu category={category} audience={audience} />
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
        <div className="mt-8 md:mt-10">{shelves}</div>
        {after}
      </div>
    </section>
  );
}
