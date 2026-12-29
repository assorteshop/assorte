"use client";

import { useEffect, useRef } from "react";

// A silent advertising clip. It loads and plays only while at least 60% of it is on screen.
// `queue`: of all the queue clips on screen one plays at a time; when it ends, the next one starts
// (a single one repeats). Without `queue` (the product gallery) the clip simply loops.
// People who ask their device for less motion see the still picture.

const queue = new Map<HTMLVideoElement, boolean>();
let current: HTMLVideoElement | null = null;

const play = (v: HTMLVideoElement) => void v.play().catch(() => {}); // autoplay refused: the poster stays

function playNext(after?: HTMLVideoElement) {
  const visible = [...queue]
    .filter(([, on]) => on)
    .map(([v]) => v)
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  if (!after && current && visible.includes(current)) return;
  const next = visible.length ? visible[(after ? visible.indexOf(after) + 1 : 0) % visible.length] : null;
  for (const v of queue.keys()) if (v !== next) v.pause();
  current = next;
  if (next) play(next);
}

export function ClipVideo({
  src,
  poster,
  label,
  queued = false,
  onEnded,
  className = "",
}: {
  src: string;
  poster?: string | null;
  label: string;
  queued?: boolean;
  /** Called when the clip ends (a slider moves on); then the clip does not repeat by itself. */
  onEnded?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.muted = true; // iPhone starts a clip by itself only when it is muted
    const toNext = () => playNext(v);
    if (queued) {
      queue.set(v, false);
      v.addEventListener("ended", toNext);
    }
    let onScreen = false;
    const seen = (on: boolean) => {
      onScreen = on;
      if (queued) {
        queue.set(v, on);
        playNext();
      } else if (on) play(v);
      else v.pause();
    };
    const io = new IntersectionObserver((entries) => seen(entries[entries.length - 1].intersectionRatio >= 0.6), { threshold: [0, 0.6] });
    io.observe(v);
    // The browser pauses silent clips in a background tab: carry on when the customer comes back.
    const onReturn = () => {
      if (document.visibilityState === "visible" && (queued ? current === v : onScreen)) play(v);
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onReturn);
      v.removeEventListener("ended", toNext);
      v.pause();
      if (queue.delete(v) && current === v) {
        current = null;
        playNext();
      }
    };
  }, [src, queued]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster ?? undefined}
      aria-label={label}
      muted
      playsInline
      loop={!queued && !onEnded}
      onEnded={onEnded}
      preload="none"
      disablePictureInPicture
      className={className}
    />
  );
}
