import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { zhereb as z } from "@/content/zhereb";

// Home page, after «Популярні товари» (where the «Жереб» card used to be): a warm «Звук · Вініл» block.
// Right (top on phones): a silent loop of the founder's turntable video, public/video/vinyl-loop.*
// (a stretch with no song lyrics on screen, 18 s, no sound). Visitors who ask for less motion get the still frame.
// Bottom: a small «Жереб» card; while «Жереб» is not on sale it says «скоро повернеться» and leads nowhere.
export function VinylPromo({ zherebOn }: { zherebOn: boolean }) {
  const zherebInner = (
    <>
      <span aria-hidden className="relative grid size-14 shrink-0 place-items-center rounded-full bg-[#c9a37a] shadow-[inset_0_0_0_6px_#b48a5f]">
        <span className="size-3 rounded-full bg-[#f4ece3]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-heading text-[24px] font-bold leading-none">{z.hero.title}</span>
          <span className="font-script text-[20px] leading-tight text-red">{z.hero.subtitle}</span>
        </span>
        <span className="mt-1.5 block text-[15px] leading-snug text-muted">
          {zherebOn ? z.hero.lead : "Платівка-сюрприз за настроєм скоро повернеться."}
        </span>
      </span>
      {zherebOn && (
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-graphite text-white transition-colors group-hover/zh:bg-red">
          <ArrowRight size={18} aria-hidden />
        </span>
      )}
    </>
  );
  const zherebBox = "group/zh mt-8 flex items-center gap-4 rounded-[24px] bg-[#ebdfd1] p-4 pr-5 md:mt-10";

  return (
    <section aria-labelledby="vinyl-promo-title" className="mx-auto max-w-[1280px] px-5 pb-10 pt-2 md:px-8 md:pb-14">
      <div className="grid overflow-hidden rounded-[36px] bg-[#f4ece3] md:grid-cols-12">
        {/* Video: on phones on top, on computers on the right */}
        <div className="relative aspect-[4/5] overflow-hidden md:order-2 md:col-span-5 md:m-4 md:aspect-auto md:min-h-[560px] md:rounded-[28px]">
          {/* eslint-disable-next-line @next/next/no-img-element -- a still frame under the video, no resizing needed */}
          <img src="/video/vinyl-poster.webp" alt="" aria-hidden className="absolute inset-0 size-full object-cover object-[50%_72%]" />
          <video
            className="absolute inset-0 size-full object-cover object-[50%_72%] motion-reduce:hidden"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/video/vinyl-poster.webp"
            aria-label="Програвач грає вінілову платівку в теплій кімнаті"
          >
            <source src="/video/vinyl-loop.webm" type="video/webm" />
            <source src="/video/vinyl-loop.mp4" type="video/mp4" />
          </video>
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#3b2414]/55 via-transparent to-[#f4ece3]/10" />
          <p className="absolute inset-x-0 bottom-0 p-6 font-script text-[24px] leading-tight text-white md:p-8 md:text-[28px]">
            Поставте голку — решту зробить музика.
          </p>
        </div>

        {/* Words */}
        <div className="flex flex-col justify-center p-6 pb-7 sm:p-8 md:order-1 md:col-span-7 md:p-14">
          <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-red">Звук · Вініл</p>
          <h2 id="vinyl-promo-title" className="mt-4 font-heading text-[40px] font-medium leading-[1.05] tracking-[-0.02em] sm:text-[52px] md:text-[64px]">
            Музика, яку
            <span className="mt-1 block font-script text-[44px] font-normal leading-[1.1] tracking-normal text-red sm:text-[56px] md:text-[68px]">
              можна торкнутися
            </span>
          </h2>
          <p className="mt-5 max-w-[460px] text-[17px] leading-relaxed text-muted">
            Платівки з історією і нові видання: рок, джаз, фанк, соул і класика. Теплий звук, обкладинка в руках
            і вечір, який звучить інакше.
          </p>
          <div className="mt-7">
            <Link
              href="/catalog/sound/vinyl"
              className="inline-flex items-center gap-3 rounded-full bg-graphite px-7 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-red"
            >
              Обрати платівку <ArrowRight size={16} aria-hidden />
            </Link>
          </div>

          {zherebOn ? (
            <Link href="/zhereb" className={zherebBox}>
              {zherebInner}
            </Link>
          ) : (
            <div className={zherebBox}>{zherebInner}</div>
          )}
        </div>
      </div>
    </section>
  );
}
