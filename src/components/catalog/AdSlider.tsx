"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ClipVideo } from "@/components/product/ClipVideo";
import { formatUah } from "@/lib/format";
import type { ProductCardData } from "@/lib/products";
import { shownVideo } from "@/lib/product-video";
import { oldPriceOf } from "@/lib/sale-price";
import { OldPrice } from "./OldPrice";

const PHOTO_MS = 7000;

// The advertising slider of a section page: one product per slide. A slide with a clip moves on when
// the clip ends, a slide with a photo after a few seconds. One slide alone just repeats its clip.
export function AdSlider({ products }: { products: ProductCardData[] }) {
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const many = products.length > 1;

  const show = (i: number) => {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: ((i + products.length) % products.length) * el.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = strip.current;
    if (el?.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  const current = products[active];
  const still = many && current && !shownVideo(current);
  useEffect(() => {
    if (!still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      const el = strip.current;
      el?.scrollTo({ left: ((active + 1) % products.length) * el.clientWidth, behavior: "smooth" });
    }, PHOTO_MS);
    return () => clearTimeout(t);
  }, [still, active, products.length]);

  if (products.length === 0) return null;
  const arrow = "grid size-9 place-items-center rounded-full border border-line bg-white transition-colors hover:border-red hover:text-red";

  return (
    <section aria-roledescription="carousel" aria-label="Реклама" className="mb-10 md:mb-12">
      <div
        ref={strip}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[32px] bg-graphite [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p, i) => {
          const video = shownVideo(p);
          const picture = video?.poster ?? p.image_url;
          const oldPrice = oldPriceOf(p);
          const href = `/products/${p.slug}`;
          const tab = i === active ? undefined : -1;
          return (
            <article key={p.id} className="relative flex w-full shrink-0 snap-center snap-always flex-col overflow-hidden text-white lg:flex-row-reverse">
              {picture && (
                // The same picture, blurred, colours the whole banner to match the clip.
                <Image src={picture} alt="" aria-hidden fill sizes="200px" className="scale-125 object-cover opacity-30 blur-3xl" />
              )}
              <Link href={href} tabIndex={-1} aria-hidden className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#ebe4dc] lg:w-1/2 lg:max-w-[460px]">
                {video ? (
                  <ClipVideo
                    src={video.url}
                    poster={picture}
                    label={`Відео: ${p.name}`}
                    onEnded={many ? () => show(i + 1) : undefined}
                    className="absolute inset-0 size-full object-cover"
                  />
                ) : (
                  p.image_url && <Image src={p.image_url} alt="" fill sizes="(min-width: 1024px) 460px, 100vw" className="object-cover" />
                )}
              </Link>
              <div className="relative flex flex-1 flex-col items-start justify-center p-6 pb-7 lg:p-8 xl:p-12">
                <h2 className="line-clamp-4 font-heading text-[24px] font-medium leading-[1.15] tracking-[-0.01em] lg:text-[22px] xl:text-[32px]">{p.name}</h2>
                {p.tagline && <p className="mt-3 line-clamp-2 text-[15px] leading-snug text-white/80">{p.tagline}</p>}
                <p className="mt-5 flex items-baseline gap-3 font-heading text-[24px] font-bold leading-none lg:mt-4 xl:mt-5 xl:text-[28px]">
                  <span>
                    {p.priceFrom && <span className="mr-1 font-sans text-[15px] font-normal text-white/75">від</span>}
                    {formatUah(p.price_uah)}
                  </span>
                  {oldPrice !== null && <OldPrice value={oldPrice} className="text-[16px] font-normal" />}
                </p>
                <Link
                  href={href}
                  tabIndex={tab}
                  aria-label={`Детальніше: ${p.name}`}
                  className="mt-7 inline-flex lg:mt-5 xl:mt-7 items-center gap-2 rounded-full bg-red px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-white hover:text-red"
                >
                  Детальніше <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      {many && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" onClick={() => show(active - 1)} aria-label="Попередній банер" className={arrow}>
            <ChevronLeft size={18} />
          </button>
          <div className="flex gap-2.5">
            {products.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => show(i)}
                aria-label={`Банер ${i + 1} з ${products.length}`}
                aria-current={i === active}
                className={`size-[11px] rounded-full border transition-colors ${i === active ? "border-graphite bg-graphite" : "border-[#c9c2ba] hover:border-graphite"}`}
              />
            ))}
          </div>
          <button type="button" onClick={() => show(active + 1)} aria-label="Наступний банер" className={arrow}>
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
