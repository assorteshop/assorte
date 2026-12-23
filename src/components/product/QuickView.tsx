import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Banknote, CreditCard, Mail, Truck } from "lucide-react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { ProductGallery } from "@/components/catalog/ProductGallery";
import { HandmadeNote } from "@/components/catalog/HandmadeNote";
import { OldPrice } from "@/components/catalog/OldPrice";
import { ProductModal } from "@/components/product/ProductModal";
import { QuickDetails } from "@/components/product/QuickDetails";
import { Stars } from "@/components/product/Stars";
import { TrackViewItem } from "@/components/product/TrackViewItem";
import { VinylMood, VinylPassport } from "@/components/product/VinylDetails";
import { getShownCategory } from "@/lib/categories";
import { formatUah } from "@/lib/format";
import { isHandmade } from "@/lib/handmade";
import { INSTALLMENT_LOGO, INSTALLMENT_NAME, PARTS_NAME } from "@/lib/payments";
import { currentPaymentOptions } from "@/lib/payments-server";
import { getProductReviews } from "@/lib/reviews";
import { formatRating, reviewsWord } from "@/lib/review-schema";
import { getProductBySlug, getVariants, isZherebLive } from "@/lib/products";
import { richTextToHtml } from "@/lib/rich-text";
import { oldPriceOf } from "@/lib/sale-price";
import { spotifyEmbedUrl, tracklistLines } from "@/lib/vinyl";
import { isZherebArticle } from "@/lib/zhereb";

// The product window (opened from a list without leaving it): photos, price and «Додати в кошик»,
// for records the Spotify player right under it, then delivery and payment (instalments) and
// «Детальніше», which opens the description and specifications. Reviews stay on the full page.
export async function QuickView({ slug }: { slug: string }) {
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const category = product.category
    ? getShownCategory(product.category)
    : undefined;

  if (isZherebArticle(product.article)) {
    return (
      <ProductModal title="Жереб">
        <div className="p-8 pt-20 text-center">
          <p className="font-heading text-[28px] font-bold">Жереб</p>
          <Link
            href="/zhereb"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-red px-7 py-3.5 text-white"
          >
            Обрати настрій <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </ProductModal>
    );
  }

  const [variants, reviews, zherebOn] = await Promise.all([
    getVariants(product.article),
    getProductReviews(product.id),
    product.vinyl?.mood ? isZherebLive() : Promise.resolve(false),
  ]);
  const oldPrice = oldPriceOf(product);
  const descriptionHtml = richTextToHtml(product.description);
  const spotify = spotifyEmbedUrl(product.vinyl?.spotify_url);
  const tracks = tracklistLines(product.vinyl?.tracklist);
  const pay = currentPaymentOptions();
  const chip =
    "inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px]";
  const images =
    product.images.length > 0
      ? product.images
      : product.image_url
        ? [product.image_url]
        : [];

  return (
    <ProductModal title={product.name}>
      <div className="grid gap-x-10 gap-y-6 p-5 pb-8 md:grid-cols-2 md:p-8 md:pr-10">
        <div className="md:self-start">
          <ProductGallery
            images={images}
            alt={product.name}
            badge={product.badge}
            sale={oldPrice !== null}
          />
        </div>

        <div className="md:flex md:flex-col md:pt-8">
          {category && (
            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-red">
              {category.eyebrow}
            </p>
          )}
          <h2 className="mt-2 text-[22px] leading-tight md:text-[24px]">
            {product.name}
          </h2>
          {product.tagline && (
            <p className="mt-1.5 text-[14px] text-muted">{product.tagline}</p>
          )}
          {/* Rating from the reviews; the reviews themselves are on the product page. */}
          <a
            href={`/products/${product.slug}#product-tabs`}
            className="mt-3 inline-flex flex-wrap items-center gap-x-2 text-[14px] hover:text-red"
          >
            <Stars rating={reviews.count > 0 ? reviews.average : 0} />
            {reviews.count > 0 ? (
              <span>
                <strong className="font-medium">
                  {formatRating(reviews.average)}
                </strong>{" "}
                <span className="text-muted">
                  {reviews.count} {reviewsWord(reviews.count)}
                </span>
              </span>
            ) : (
              <span className="text-muted">Поки немає відгуків</span>
            )}
          </a>
          {isHandmade(product) && <HandmadeNote className="mt-4" />}
          <VinylMood vinyl={product.vinyl} zherebOn={zherebOn} />

          {variants.length > 1 && (
            <div className="mt-5">
              <p className="text-[13px] text-muted">
                {isHandmade(product) ? "Розмір" : "Варіант"}
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {variants.map((v) => (
                  <li key={v.slug}>
                    {/* «replace»: switching variants does not add steps, so «Назад» still closes the window. */}
                    <Link
                      href={`/products/${v.slug}`}
                      replace
                      scroll={false}
                      aria-current={
                        v.slug === product.slug ? "page" : undefined
                      }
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

          <div className="mt-5 flex flex-wrap items-start gap-x-6 gap-y-3">
            <div className="pt-2.5">
              {oldPrice !== null && (
                <OldPrice
                  value={oldPrice}
                  className="mb-2 block w-fit text-[17px]"
                />
              )}
              <p
                className={`text-[26px] font-medium leading-none ${oldPrice !== null ? "text-red" : ""}`}
              >
                {formatUah(product.price_uah)}
              </p>
            </div>
            <AddToCartButton product={product} variant="inline" />
            <TrackViewItem
              slug={product.slug}
              name={product.name}
              price={product.price_uah}
            />
          </div>

          {spotify && (
            <iframe
              src={spotify}
              title={`${product.name} — Spotify`}
              width="100%"
              height="152"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              className="mt-6 block rounded-[12px] border-0"
            />
          )}

          {/* Delivery and payment, short: four white chips, then the instalment options. */}
          {/* On computers this block sits at the bottom, level with the bottom of the photo. */}
          <div className="mt-6 md:mt-auto md:pt-6">
            <ul
              className="flex flex-wrap gap-2"
              aria-label="Доставка та оплата"
            >
              <li className={chip}>
                <Truck
                  size={16}
                  strokeWidth={1.5}
                  className="text-red"
                  aria-hidden
                />
                Нова пошта
              </li>
              <li className={chip}>
                <Mail
                  size={16}
                  strokeWidth={1.5}
                  className="text-red"
                  aria-hidden
                />
                Укрпошта
              </li>
              <li className={chip}>
                <Banknote
                  size={16}
                  strokeWidth={1.5}
                  className="text-red"
                  aria-hidden
                />
                Післяоплата
              </li>
              {pay.card !== null && (
                <li className={chip}>
                  <CreditCard
                    size={16}
                    strokeWidth={1.5}
                    className="text-red"
                    aria-hidden
                  />
                  Оплата карткою
                </li>
              )}
            </ul>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {pay.installment && (
                <li className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- a tiny SVG, nothing to optimise */}
                  <img
                    src={INSTALLMENT_LOGO}
                    alt=""
                    width={28}
                    height={28}
                    className="size-7 shrink-0"
                  />
                  {INSTALLMENT_NAME}
                </li>
              )}
              <li className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- a tiny image, nothing to optimise */}
                <img
                  src="/payments/pokupka-chastynamy.png"
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 shrink-0"
                />
                <span>
                  {PARTS_NAME}{" "}
                  <span className="text-muted">(без переплат і комісій)</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Under the photo and the payment options: «Детальніше» across the window. */}
        <div className="md:col-span-2">
          <QuickDetails>
            {descriptionHtml ? (
              <div
                className="text-[15px] leading-[1.7] [&_li]:ml-1 [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_p:first-child]:mt-0 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-6"
                dangerouslySetInnerHTML={{ __html: descriptionHtml }}
              />
            ) : null}
            <VinylPassport vinyl={product.vinyl} />
            {product.specs.length > 0 && (
              <table className="mt-6 w-full border-collapse text-[14px] leading-normal">
                <caption className="mb-2 text-left text-[13px] text-muted">
                  Характеристики
                </caption>
                <tbody>
                  {product.specs.map((row, i) => (
                    <tr
                      key={`${row.name}-${i}`}
                      className={i % 2 === 0 ? "bg-white" : ""}
                    >
                      <th
                        scope="row"
                        className="w-[42%] border-b border-line px-4 py-3 text-left font-medium align-top"
                      >
                        {row.name}
                      </th>
                      <td className="border-b border-line px-4 py-3 align-top">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {tracks.length > 0 && (
              <>
                <p className="mt-6 text-[13px] text-muted">Треклист</p>
                <ol className="mt-2 divide-y divide-line border-y border-line text-[14px]">
                  {tracks.map((t, i) => (
                    <li key={`${t}-${i}`} className="py-2.5">
                      {t}
                    </li>
                  ))}
                </ol>
              </>
            )}
            {!descriptionHtml &&
              product.specs.length === 0 &&
              tracks.length === 0 && (
                <p className="text-[15px] text-muted">Опис ще не додано.</p>
              )}
            {/* A full page load on purpose: reviews and the rest live on the product page. */}
            <a
              href={`/products/${product.slug}`}
              className="mt-6 inline-block text-[14px] text-red underline underline-offset-4"
            >
              Відгуки та сторінка товару →
            </a>
          </QuickDetails>
        </div>
      </div>
    </ProductModal>
  );
}
