"use client";

import { SaleCorner } from "./SaleCorner";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useRef, useState } from "react";
import { ClipVideo } from "@/components/product/ClipVideo";
import type { ProductVideo } from "@/lib/product-video";
import { productAlt } from "@/lib/seo";

type Slide = { src: string; video?: ProductVideo };

// All photos sit in one horizontal strip with scroll snapping, so on a phone you swipe
// between them with a finger; thumbnails, arrows (desktop) and dots follow the strip.
export function ProductGallery({
  images,
  video,
  alt,
  badge,
  sale = false,
}: {
  images: string[];
  /** The advertising clip: second in the strip, after the main photo. */
  video?: ProductVideo | null;
  alt: string;
  badge?: string | null;
  /** The product has a sale price: «АКЦІЯ» in the corner. */
  sale?: boolean;
}) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const slides: Slide[] = images.map((src) => ({ src }));
  if (video) slides.splice(1, 0, { src: video.url, video });
  const many = slides.length > 1;
  const still = (s: Slide) => (s.video ? s.video.poster ?? images[0] : s.src);
  const photoNo = (s: Slide) => images.indexOf(s.src);

  const show = (i: number) => {
    const el = strip.current;
    if (!el) return;
    const next = Math.min(Math.max(i, 0), slides.length - 1);
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    setActive(next);
  };

  const onScroll = () => {
    const el = strip.current;
    if (!el || !el.clientWidth) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  const arrow =
    "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-graphite shadow-sm transition hover:bg-red hover:text-white disabled:pointer-events-none disabled:opacity-0 md:grid";

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[6px] bg-[#ece8e2]">
        <div
          ref={strip}
          onScroll={onScroll}
          className="flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label="Фото товару, гортайте вліво або вправо"
        >
          {slides.map((s, i) => (
            <div key={s.src} className="relative size-full shrink-0 snap-center snap-always">
              {s.video ? (
                <ClipVideo src={s.src} poster={still(s)} label={`Відео: ${alt}`} className="absolute inset-0 size-full object-cover" />
              ) : (
                <Image
                  src={s.src}
                  alt={productAlt(alt, photoNo(s))}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-contain"
                />
              )}
            </div>
          ))}
        </div>
        {sale && <SaleCorner large />}
        {badge && (
          <span className={`pointer-events-none absolute left-4 ${sale ? "top-[64px]" : "top-4"} rounded-full bg-red px-3 py-1 text-[11px] font-medium text-white`}>
            {badge}
          </span>
        )}
        {many && (
          <>
            <button type="button" onClick={() => show(active - 1)} disabled={active === 0} aria-label="Попереднє фото" className={`${arrow} left-3`}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => show(active + 1)} disabled={active === slides.length - 1} aria-label="Наступне фото" className={`${arrow} right-3`}>
              <ChevronRight size={20} />
            </button>
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {slides.map(({ src }, i) => (
                <span key={src} className={`h-1.5 rounded-full bg-white shadow-sm transition-all ${i === active ? "w-5" : "w-1.5 opacity-60"}`} />
              ))}
            </div>
          </>
        )}
      </div>
      {many && (
        <ul className="mt-3 grid grid-cols-5 gap-2" aria-label="Мініатюри фото">
          {slides.map((s, i) => (
            <li key={s.src}>
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={s.video ? "Відео" : `Фото ${photoNo(s) + 1}`}
                aria-current={i === active}
                className={`relative block aspect-square w-full overflow-hidden rounded-[4px] bg-[#ece8e2] ring-offset-2 ${
                  i === active ? "ring-2 ring-graphite" : "ring-1 ring-line"
                }`}
              >
                {still(s) && <Image src={still(s)} alt={s.video ? "" : productAlt(alt, photoNo(s))} fill sizes="100px" className="object-cover" />}
                {s.video && (
                  <span aria-hidden className="absolute inset-0 grid place-items-center bg-black/25">
                    <span className="grid size-7 place-items-center rounded-full bg-white/90 text-graphite">
                      <Play size={13} fill="currentColor" className="translate-x-px" />
                    </span>
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
