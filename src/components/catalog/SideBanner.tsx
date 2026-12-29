import Image from "next/image";
import Link from "next/link";
import { ClipVideo } from "@/components/product/ClipVideo";
import { formatUah } from "@/lib/format";
import type { ProductCardData } from "@/lib/products";
import { shownVideo } from "@/lib/product-video";

/** One advertised product: under the section menu on a computer, after the products on a phone. */
export function SideBanner({ product: p, className = "" }: { product: ProductCardData; className?: string }) {
  const video = shownVideo(p);
  return (
    <Link href={`/products/${p.slug}`} className={`group/side block overflow-hidden rounded-[28px] bg-[#f3eee8] ${className}`}>
      <span className="relative block aspect-square overflow-hidden rounded-[28px] bg-[#ebe4dc]">
        {video ? (
          <ClipVideo src={video.url} poster={video.poster ?? p.image_url} label={`Відео: ${p.name}`} className="absolute inset-0 size-full object-cover" />
        ) : (
          p.image_url && <Image src={p.image_url} alt="" fill sizes="(min-width: 768px) 230px, 100vw" className="object-cover" />
        )}
      </span>
      <span className="block px-4 pb-4 pt-3">
        <span className="line-clamp-2 text-[14px] leading-snug">{p.name}</span>
        <span className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="font-heading text-[16px] font-bold">
            {p.priceFrom && <span className="mr-1 font-sans text-[12px] font-normal text-muted">від</span>}
            {formatUah(p.price_uah)}
          </span>
          <span className="text-[13px] font-medium text-red group-hover/side:underline">Детальніше →</span>
        </span>
      </span>
    </Link>
  );
}
