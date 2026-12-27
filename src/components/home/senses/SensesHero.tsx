"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type CSSProperties, type MouseEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { Heart } from "@/components/brand/Heart";
import { senses, sensesHero as t, type SenseId } from "@/content/senses";
import { clock, daylight, EVENING, MORNING } from "@/lib/daylight";
import { createJazz, type Jazz } from "@/lib/jazz";
import { createMist, type Mist } from "@/lib/mist";
import css from "./senses.module.css";

const IMG = "/images/home/senses";
const PHONE = "(max-aspect-ratio: 4/5)"; // the same line is in senses.module.css
const NOZZLE = { phone: { x: 0.746, y: 0.575 }, wide: { x: 0.56, y: 0.545 } };
const OVAL = "M12 30C10 8 60 2 104 3c52 1 88 10 85 29-3 20-52 27-98 25C44 55 6 47 13 24 18 12 40 6 62 5";

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// First screen «Чотири відчуття»: one photo of a jazz coffee bar, where each object is a button.
// A tap lets the visitor feel the section first (music, mist, light, leather), then offers the way in:
// the link, or a second tap on the same object.
// It is a slide of Hero, which keeps the chosen sense: it waits while one is on and ends it on leaving.
export function SensesHero({
  active,
  setActive,
}: {
  active: SenseId | null;
  setActive: (id: SenseId | null) => void;
}) {
  const [hour, setHour] = useState(EVENING);
  const router = useRouter();
  const hero = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const jazz = useRef<Jazz | null>(null);
  const mist = useRef<Mist | null>(null);
  const sweep = useRef(0);
  const shown = useRef(false);
  const chosenAt = useRef(0);
  const press = useRef({ x: 0, y: 0 });
  const stroke = useRef<{ t: number; x: number; y: number } | null>(null);

  // No sense chosen (closed here or by the slider): silence.
  useEffect(() => {
    if (active) return;
    cancelAnimationFrame(sweep.current);
    jazz.current?.stop();
    mist.current?.stop();
  }, [active]);

  // Leaving the page or hiding the tab always ends the sound.
  useEffect(() => {
    const quiet = () => {
      if (document.hidden) setActive(null);
    };
    document.addEventListener("visibilitychange", quiet);
    return () => {
      document.removeEventListener("visibilitychange", quiet);
      cancelAnimationFrame(sweep.current);
      jazz.current?.dispose();
      mist.current?.dispose();
      jazz.current = mist.current = null;
      setActive(null);
    };
  }, [setActive]);

  const sound = () =>
    (jazz.current ??= createJazz((on) => hero.current?.style.setProperty("--beat", on ? "1" : "0")));

  // The first tap on «Час» shows what it does: evening → morning → evening.
  const showDay = () => {
    if (shown.current || prefersStill()) return;
    shown.current = true;
    let start = 0;
    const from = hour;
    const tick = (now: number) => {
      start ||= now;
      const k = Math.min(1, (now - start) / 3600);
      setHour(from - ((1 - Math.cos(k * Math.PI * 2)) / 2) * (from - MORNING));
      if (k < 1) sweep.current = requestAnimationFrame(tick);
    };
    sweep.current = requestAnimationFrame(tick);
  };

  const choose = (next: SenseId | null) => {
    cancelAnimationFrame(sweep.current);
    jazz.current?.stop();
    mist.current?.stop();
    setActive(next);
    if (next) sound().play(next);
    if (next === "time") showDay();
    if (next === "aroma" && canvas.current && !prefersStill()) {
      mist.current ??= createMist(canvas.current);
      mist.current.spray(window.matchMedia(PHONE).matches ? NOZZLE.phone : NOZZLE.wide);
    }
  };

  const onSense = (id: SenseId, e: MouseEvent) => {
    if (id !== active) {
      chosenAt.current = e.timeStamp;
      choose(id);
      return;
    }
    // The second tap opens the section, like the link. A double click or a stroke over the bag is not one.
    if (e.timeStamp - chosenAt.current < 600) return;
    if (e.detail > 0 && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 8) return;
    const to = senses.find((s) => s.id === id);
    if (to) router.push(`/catalog/${to.category}`);
  };

  const onStroke = (e: PointerEvent<HTMLButtonElement>) => {
    if (active !== "touch") return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${((e.clientX - box.left) / box.width) * 100}%`);
    e.currentTarget.style.setProperty("--my", `${((e.clientY - box.top) / box.height) * 100}%`);
    const now = performance.now();
    const last = stroke.current;
    if (last && now - last.t < 70) return;
    stroke.current = { t: now, x: e.clientX, y: e.clientY };
    const moved = last ? Math.hypot(e.clientX - last.x, e.clientY - last.y) : 0;
    if (moved < 5) return;
    jazz.current?.rustle(Math.min(0.16, moved / 260));
    if (e.pointerType === "touch") navigator.vibrate?.(8);
  };

  const sense = senses.find((s) => s.id === active);

  return (
    <div
      ref={hero}
      role="group"
      aria-label="ASSORTE: звук, аромат, час і дотик"
      data-on={active ?? undefined}
      className={css.hero}
      style={{ "--day": daylight(hour).toFixed(3) } as CSSProperties}
      onKeyDown={(e) => e.key === "Escape" && active && choose(null)}
    >
      <div className={css.stage}>
        <picture>
          <source
            media={PHONE}
            srcSet={`${IMG}/start-m_1080.webp 1080w, ${IMG}/start-m_1728.webp 1728w`}
            sizes="max(100vw, 57vh)"
          />
          <img
            src={`${IMG}/start-d_2048.webp`}
            srcSet={`${IMG}/start-d_2048.webp 2048w, ${IMG}/start-d_3072.webp 3072w`}
            sizes="max(100vw, 178vh)"
            alt={t.alt}
            fetchPriority="high"
          />
        </picture>
        <i className={css.sun} />
        <i className={css.beam} />
        <i className={css.dial} />
        <i className={css.amber} />
        <canvas ref={canvas} aria-hidden />
      </div>
      <div aria-hidden className={css.shade} />

      <div className={css.stage}>
        {senses.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={active === s.id}
            className={`${css.sense} ${css[s.id]}`}
            onPointerDown={(e) => (press.current = { x: e.clientX, y: e.clientY })}
            onClick={(e) => onSense(s.id, e)}
            onPointerMove={s.id === "touch" ? onStroke : undefined}
          >
            {s.id === "touch" && <span className={css.glow} />}
            <span data-word className={css.word}>
              <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden focusable="false">
                <path pathLength={1} d={OVAL} />
              </svg>
              {s.word}
            </span>
          </button>
        ))}
      </div>

      <div className={`${css.say} ${css.intro}`}>
        <h1>
          {t.title[0]}{" "}
          <span className="whitespace-nowrap">
            {t.title[1]} <Heart className="inline-block h-[0.72em] w-auto align-[-0.04em]" />
          </span>
        </h1>
        <p>{t.hint}</p>
      </div>

      {sense && (
        <div key={sense.id} className={`${css.say} ${css.panel}`}>
          <div className={css.row}>
            {sense.id === "time" && (
              <label className={css.time}>
                <span>{t.morning}</span>
                <input
                  type="range"
                  min={7}
                  max={22}
                  step={0.25}
                  value={hour}
                  aria-label={t.hourLabel}
                  aria-valuetext={clock(hour)}
                  onChange={(e) => {
                    cancelAnimationFrame(sweep.current);
                    setHour(Number(e.target.value));
                  }}
                />
                <span>{t.evening}</span>
                <output>{clock(hour)}</output>
              </label>
            )}
            <Link href={`/catalog/${sense.category}`} className={css.go}>
              {sense.go} →
            </Link>
            <button type="button" className={css.close} onClick={() => choose(null)}>
              {sense.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
