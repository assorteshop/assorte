"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ClipVideo } from "@/components/product/ClipVideo";

const PHOTO_MS = 7000;

export type AdMedia = { clip: string | null; picture: string | null };
export type AdSlide = {
  href: string;
  name: string;
  /** Made for this place, 1840×800. */
  wide: AdMedia | null;
  /** The product's own square clip or photo: on phones, and on computers until a wide one is uploaded. */
  square: AdMedia;
};

function Media({ media, label, fit, onEnded, sizes }: { media: AdMedia; label: string; fit: string; onEnded?: () => void; sizes: string }) {
  if (media.clip) return <ClipVideo src={media.clip} poster={media.picture} label={`Відео: ${label}`} onEnded={onEnded} className={`absolute inset-0 size-full ${fit}`} />;
  return media.picture && <Image src={media.picture} alt={label} fill sizes={sizes} className={fit} />;
}

// The advertising slider of a section page: one clip across the whole banner, «Детальніше» leads to the product.
// A clip moves the slider on when it ends, a picture after a few seconds. One slide alone just repeats.
export function AdSlider({ slides }: { slides: AdSlide[] }) {
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const many = slides.length > 1;

  const show = (i: number) => {
    const el = strip.current;
    el?.scrollTo({ left: ((i + slides.length) % slides.length) * el.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const el = strip.current;
    if (el?.clientWidth) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  useEffect(() => {
    if (!many || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = slides[active];
    const shown = window.matchMedia("(min-width: 1024px)").matches ? (s?.wide ?? s?.square) : (s?.square.clip ? s.square : (s?.wide ?? s?.square));
    if (!shown || shown.clip) return;
    const t = setTimeout(() => {
      const el = strip.current;
      el?.scrollTo({ left: ((active + 1) % slides.length) * el.clientWidth, behavior: "smooth" });
    }, PHOTO_MS);
    return () => clearTimeout(t);
  }, [many, active, slides]);

  if (slides.length === 0) return null;
  const arrow = "grid size-9 place-items-center rounded-full border border-line bg-white transition-colors hover:border-red hover:text-red";

  return (
    <section aria-roledescription="carousel" aria-label="Реклама" className="mb-10 md:mb-12">
      <div
        ref={strip}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[32px] bg-graphite [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => {
          const onEnded = many ? () => show(i + 1) : undefined;
          // Phones: the product's square clip fills the screen better than a wide one; without it the wide one is shown whole.
          const phone = s.square.clip ? s.square : (s.wide ?? s.square);
          const backdrop = (m: AdMedia) => m.picture && <Image src={m.picture} alt="" aria-hidden fill sizes="200px" className="scale-125 object-cover opacity-40 blur-3xl" />;
          return (
            <article key={i} className="relative w-full shrink-0 snap-center snap-always overflow-hidden">
              <Link href={s.href} tabIndex={-1} aria-hidden className="block">
                <div className="relative aspect-square overflow-hidden lg:hidden">
                  {backdrop(phone)}
                  <Media media={phone} label={s.name} fit="object-contain" onEnded={onEnded} sizes="100vw" />
                </div>
                <div className="relative hidden aspect-[23/10] overflow-hidden lg:block">
                  {s.wide ? (
                    <Media media={s.wide} label={s.name} fit="object-cover" onEnded={onEnded} sizes="1100px" />
                  ) : (
                    // No wide clip yet: the square one in the middle, its edges melting into its own colours.
                    <>
                      {backdrop(s.square)}
                      <div className="absolute inset-y-0 left-1/2 aspect-square -translate-x-1/2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
                        <Media media={s.square} label={s.name} fit="object-cover" onEnded={onEnded} sizes="480px" />
                      </div>
                    </>
                  )}
                </div>
              </Link>
              <div className="p-5 lg:absolute lg:bottom-0 lg:left-0 lg:p-8">
                <Link
                  href={s.href}
                  tabIndex={i === active ? undefined : -1}
                  aria-label={`Детальніше: ${s.name}`}
                  className="flex items-center justify-center gap-2 rounded-full bg-red px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-white hover:text-red lg:inline-flex"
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
            {slides.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => show(i)}
                aria-label={`Банер ${i + 1} з ${slides.length}`}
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
