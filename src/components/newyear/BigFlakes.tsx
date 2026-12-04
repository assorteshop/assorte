"use client";

import { useState } from "react";

// Three large snowflakes (a real six-armed crystal, not a dot) falling slowly, turning and swaying.
// Each one starts again from the top at a new random place when it reaches the bottom.

function Crystal({ className = "" }: { className?: string }) {
  const arm = (
    <g>
      <line x1="0" y1="0" x2="0" y2="-44" />
      <polyline points="-9,-34 0,-25 9,-34" />
      <polyline points="-7,-44 0,-37 7,-44" />
      <line x1="0" y1="-16" x2="-6" y2="-21" />
      <line x1="0" y1="-16" x2="6" y2="-21" />
    </g>
  );
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <g fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            {arm}
          </g>
        ))}
        <circle r="6" />
      </g>
    </svg>
  );
}

type Flake = { key: number; left: number; size: number; fall: number; delay: number; spin: number };

const make = (key: number, first: boolean, i: number): Flake => ({
  key,
  left: 5 + Math.random() * 88, // % of the screen width
  // px: clearly bigger than the snow dots; a little smaller on phones
  size: (window.innerWidth < 768 ? 32 : 44) + Math.round(Math.random() * 14),
  fall: 16 + Math.random() * 8, // s from top to bottom
  delay: first ? i * 5 + Math.random() * 2 : Math.random() * 4, // spread the three apart
  spin: Math.random() < 0.5 ? -1 : 1,
});

export function BigFlakes() {
  const [flakes, setFlakes] = useState(() => [0, 1, 2].map((i) => make(i, true, i)));

  return (
    <>
      {flakes.map((f, i) => (
        <div
          key={f.key}
          aria-hidden
          className="big-flake-fall pointer-events-none fixed top-0 z-20"
          style={{ left: `${f.left}%`, width: f.size, animationDuration: `${f.fall}s`, animationDelay: `${f.delay}s` }}
          onAnimationEnd={(e) => {
            if (e.target !== e.currentTarget) return;
            setFlakes((list) => list.map((x, j) => (j === i ? make(x.key + 3, false, i) : x)));
          }}
        >
          <div className="big-flake-sway">
            <div className="big-flake-spin" style={{ animationDirection: f.spin > 0 ? "normal" : "reverse" }}>
              <Crystal className="h-auto w-full opacity-90 drop-shadow-[0_1px_2px_rgba(23,23,23,0.35)]" />
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
