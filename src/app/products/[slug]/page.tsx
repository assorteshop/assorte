import { shownVideo } from "@/lib/product-video";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { TrackViewItem } from "@/components/product/TrackViewItem";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { DeliveryPayment } from "@/components/product/DeliveryPayment";
import { ProductTabs } from "@/components/product/ProductTabs";
import { ReviewsPanel } from "@/components/product/ReviewsPanel";
import { ReviewsSummaryLink } from "@/components/product/ReviewsSummaryLink";
import { ExpandableText } from "@/components/product/ExpandableText";
import { JsonLd } from "@/components/JsonLd";
import { SiteShell } from "@/components/SiteShell";
import { getShownCategory } from "@/lib/categories";
import { isHandmade } from "@/lib/handmade";
import { HandmadeNote } from "@/components/catalog/HandmadeNote";
import { formatUah } from "@/lib/format";
import { oldPriceOf } from "@/lib/sale-price";
import { OldPrice } from "@/components/catalog/OldPrice";
import { BUY_ROW_ID, StickyBuyBar } from "@/components/cart/StickyBuyBar";
import { getArticleForProduct } from "@/lib/articles";
import { currentPaymentOptions } from "@/lib/payments-server";
import { getProductBySlug, getVariants, isZherebLive } from "@/lib/products";
import { VinylListen, VinylMood, VinylPassport } from "@/components/product/VinylDetails";
import { richTextToHtml } from "@/lib/rich-text";
import { getProductReviews } from "@/lib/reviews";
import { descriptionSnippet, productJsonLd } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site";
import { isZherebArticle } from "@/lib/zhereb";

export async function generateMetadata(
  props: PageProps<"/products/[slug]">,
): Promise<Metadata> {
  const product = await getProductBySlug((await props.params).slug);
  if (!product) return { title: "Товар — ASSORTE" };
  const title = `${product.name} — ASSORTE`;
  const description = descriptionSnippet(product.description) || undefined;
  const path = `/products/${product.slug}`;
  const image = product.images[0] ?? product.image_url ?? undefined;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", images: image ? [image] : undefined },
  };
}

async function Content(props: PageProps<"/products/[slug]">) {
  const product = await getProductBySlug((await props.params).slug);
  if (!product) notFound();
  // «Жереб» variants have no page of their own: they are chosen on /zhereb.
  if (isZherebArticle(product.article)) redirect("/zhereb");
  const category = product.category ? getShownCategory(product.category) : undefined;
  const descriptionHtml = richTextToHtml(product.description);
  const [variants, guide, reviews, zherebOn] = await Promise.all([
    getVariants(product.article),
    getArticleForProduct(product.id),
    getProductReviews(product.id),
    product.vinyl?.mood ? isZherebLive() : Promise.resolve(false),
  ]);

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-8 md:px-8 md:py-12">
      <JsonLd
        data={productJsonLd({
          product,
          category,
          base: getSiteUrl(),
          description: descriptionSnippet(product.description),
        })}
      />
      <nav aria-label="Навігація" className="text-[12px] text-muted">
        <Link href="/catalog" className="hover:text-red">Каталог</Link>
        {category && (
          <>
            {" / "}
            <Link href={`/catalog/${category.slug}`} className="hover:text-red">
              {category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-x-14 gap-y-8 md:grid-cols-2">
        <div className="md:col-start-1">
          <ProductGallery
            images={product.images.length > 0 ? product.images : product.image_url ? [product.image_url] : []}
            video={shownVideo(product)}
            alt={product.name}
            badge={product.badge}
            sale={oldPriceOf(product) !== null}
          />
        </div>

        <div className="md:col-start-2 md:row-span-3 md:row-start-1 md:self-start md:pt-4">
          {category && (
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-red">
              {category.eyebrow}
            </p>
          )}
          <h1 className="mt-2 text-[32px] leading-tight md:text-[40px]">{product.name}</h1>
          {product.tagline && <p className="mt-2 text-[15px] text-muted">{product.tagline}</p>}
          {isHandmade(product) && <HandmadeNote className="mt-4" />}
          <VinylMood vinyl={product.vinyl} zherebOn={zherebOn} />

          {variants.length > 1 && (
            <div className="mt-6">
              <p className="text-[13px] text-muted">{isHandmade(product) ? "Розмір" : "Варіант"}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {variants.map((v) => (
                  <li key={v.slug}>
                    <Link
                      href={`/products/${v.slug}`}
                      aria-current={v.slug === product.slug ? "page" : undefined}
                      className={`inline-block rounded-full border px-4 py-2 text-[14px] ${
                        v.slug === product.slug
                          ? "border-graphite bg-graphite text-white"
                          : "border-line bg-white hover:border-graphite"
                      }`}
                    >
                      {v.variant_label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.colors.length > 0 && (
            <ul className="mt-6 flex gap-2" aria-label="Доступні кольори">
              {product.colors.map((c) => (
                <li key={c} className="size-6 rounded-full border border-line" style={{ backgroundColor: c }} />
              ))}
            </ul>
          )}

          <div id={BUY_ROW_ID} className="mt-6 flex flex-wrap items-start gap-x-6 gap-y-3">
            <div className="pt-2.5">
              {oldPriceOf(product) !== null && (
                <OldPrice value={oldPriceOf(product)!} className="mb-2 block w-fit text-[17px]" />
              )}
              <p className={`text-[26px] font-medium leading-none sm:text-[28px] ${oldPriceOf(product) !== null ? "text-red" : ""}`}>
                {formatUah(product.price_uah)}
              </p>
            </div>
            <AddToCartButton product={product} variant="inline" />
            <TrackViewItem slug={product.slug} name={product.name} price={product.price_uah} />
          </div>
          <StickyBuyBar product={product} oldPrice={oldPriceOf(product)} />

          <ReviewsSummaryLink count={reviews.count} average={reviews.average} />

          <VinylPassport vinyl={product.vinyl} />

          <DeliveryPayment pay={currentPaymentOptions()} />

          {guide && (
            <p className="mt-6 text-[14px]">
              Як обрати —{" "}
              <Link href={`/blog/${guide.slug}`} className="text-red underline underline-offset-4">
                читайте в блозі: {guide.title}
              </Link>
            </p>
          )}
        </div>

        <section className="md:col-start-1">
          <ProductTabs
            reviewCount={reviews.count}
            description={
              descriptionHtml ? <ExpandableText html={descriptionHtml} /> : <p className="text-[15px] text-muted">Опис ще не додано.</p>
            }
            specs={
              product.specs.length > 0 ? (
                <table className="w-full border-collapse text-[14px] leading-normal">
                  <tbody>
                    {product.specs.map((row, i) => (
                      <tr key={`${row.name}-${i}`} className={i % 2 === 0 ? "bg-white" : ""}>
                        <th scope="row" className="w-[42%] border-b border-line px-4 py-3 text-left font-medium align-top">
                          {row.name}
                        </th>
                        <td className="border-b border-line px-4 py-3 align-top">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-[15px] text-muted">Характеристики ще не додані.</p>
              )
            }
            reviews={<ReviewsPanel slug={product.slug} reviews={reviews} />}
          />
          <VinylListen vinyl={product.vinyl} name={product.name} />
        </section>
      </div>
      {/* Room on phones so the sticky «Додати в кошик» bar never covers the end of the page. */}
      <div aria-hidden className="h-20 md:hidden" />
    </section>
  );
}

export default function ProductPage(props: PageProps<"/products/[slug]">) {
  return (
    <SiteShell>
      <Suspense fallback={<div className="h-[600px]" aria-hidden />}>
        <Content {...props} />
      </Suspense>
    </SiteShell>
  );
}
