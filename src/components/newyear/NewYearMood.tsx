"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isNewYearSeason, santaPause } from "@/lib/new-year";
import { BigFlakes } from "./BigFlakes";
import { SantaFigure } from "./SantaFigure";
import { Snow } from "./Snow";

// Home page only: snow + a small Santa with a fir tree crossing the bottom of the screen from left
// to right, then a 5–10 second pause, again and again. On only in the New Year season (see
// src/lib/new-year.ts). Visitors who asked their phone or computer for less motion see nothing.
const noSubscribe = () => () => {};

export function NewYearMood() {
  // Decided in the browser (the visitor's date and motion setting); the server renders nothing.
  const on = useSyncExternalStore(
    noSubscribe,
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches && isNewYearSeason(new Date()),
    () => false,
  );
  const [walk, setWalk] = useState(0); // 0 = Santa waits off screen; >0 = a walk is running
  const [duration, setDuration] = useState(10);
  const first = useRef(true);

  // First walk soon after the page opens; the next one 5–10 s after the previous ended.
  useEffect(() => {
    if (!on || walk !== 0) return;
    const t = setTimeout(
      () => {
        first.current = false;
        // About 120 px a second, never shorter than 7 s, so on a phone he does not run.
        setDuration(Math.max(7, window.innerWidth / 120));
        setWalk((n) => n + 1);
      },
      first.current ? 2500 : santaPause(),
    );
    return () => clearTimeout(t);
  }, [on, walk]);

  if (!on) return null;
  return (
    <>
      <Snow />
      <BigFlakes />
      {walk > 0 && (
        <div
          key={walk}
          aria-hidden
          onAnimationEnd={(e) => e.target === e.currentTarget && setWalk(0)}
          className="santa-walk pointer-events-none fixed bottom-2 left-0 z-20 w-[72px] md:bottom-4 md:w-[92px]"
          style={{ animationDuration: `${duration}s` }}
        >
          <SantaFigure className="h-auto w-full drop-shadow-[0_2px_3px_rgba(0,0,0,0.18)]" />
        </div>
      )}
    </>
  );
}
