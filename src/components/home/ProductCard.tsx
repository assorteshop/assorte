import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { HeartFrame } from "@/components/brand/HeartFrame";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { PartsButton } from "@/components/cart/PartsButton";
import { formatUah } from "@/lib/format";
import type { ProductCardData } from "@/lib/products";
import { shownVideo } from "@/lib/product-video";
import { ClipVideo } from "@/components/product/ClipVideo";
import { oldPriceOf } from "@/lib/sale-price";
import { OldPrice } from "@/components/catalog/OldPrice";
import { SaleCorner } from "@/components/catalog/SaleCorner";

// Soft card (design v2, variant B): one warm rounded block, the photo fills its whole top,
// name and price sit inside the block, bold price in the heading font, the heart cart button.
// `withVideo` («Популярні товари»): the product's advertising clip plays in place of the photo.
export function ProductCard({ product, withVideo = false }: { product: ProductCardData; withVideo?: boolean }) {
  const href = `/products/${product.slug}`;
  const oldPrice = oldPriceOf(product);
  const video = withVideo ? shownVideo(product) : null;
  return (
    <article className="group/card relative flex h-full flex-col overflow-hidden rounded-[36px] bg-[#f3eee8]">
      <div className="relative aspect-square overflow-hidden rounded-[36px] bg-[#ebe4dc]">
        {video ? (
          <ClipVideo src={video.url} poster={video.poster ?? product.image_url} label={`Відео: ${product.name}`} queued className="absolute inset-0 size-full object-cover" />
        ) : product.image_url && (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 78vw"
            className="object-cover transition-transform duration-500 group-hover/card:scale-[1.04]"
          />
        )}
        {oldPrice !== null && <SaleCorner />}
        {product.badge && (
          <span className={`absolute left-5 ${oldPrice !== null ? "top-[60px]" : "top-5"} rounded-full bg-red px-3.5 py-1.5 text-[11px] font-medium text-white`}>
            {product.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-6 pb-5 pt-4">
        <h3 className="line-clamp-2 text-[16px] leading-snug">
          <Link href={href} className="hover:text-red after:absolute after:inset-0 after:content-['']">
            {product.name}
            {product.variantCount === 1 && product.variant_label ? ` — ${product.variant_label}` : ""}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-[13px] text-muted">{product.tagline}</p>
        {product.variantCount > 1 && (
          <p className="mt-1 text-[12px] text-muted">Варіантів: {product.variantCount}</p>
        )}
        {product.colors.length > 0 && (
          <ul className="mt-3 flex gap-2" aria-label="Доступні кольори">
            {product.colors.map((c) => (
              <li
                key={c}
                className="size-3.5 rounded-full border border-line"
                style={{ backgroundColor: c }}
              />
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            {oldPrice !== null && <OldPrice value={oldPrice} className="mb-1.5 block w-fit text-[14px]" />}
            <p className={`font-heading text-[20px] font-bold leading-none ${oldPrice !== null ? "text-red" : ""}`}>
              {product.priceFrom && <span className="mr-1 font-sans text-[13px] font-normal text-muted">від</span>}
              {formatUah(product.price_uah)}
            </p>
          </div>
          <div className="relative z-10">
            {product.variantCount > 1 ? (
              <Link href={href} aria-label={`Обрати варіант: ${product.name}`} className="group block text-red">
                <HeartFrame className="size-12">
                  <ShoppingCart size={17} strokeWidth={1.9} />
                </HeartFrame>
              </Link>
            ) : (
              <AddToCartButton product={product} variant="icon" />
            )}
          </div>
        </div>
        {product.mono_parts && (
          <div className="relative z-10 mt-4">
            <PartsButton product={product} hasVariants={product.variantCount > 1} />
          </div>
        )}
      </div>
    </article>
  );
}
