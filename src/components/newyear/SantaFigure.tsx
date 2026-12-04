// A small Santa walking to the right with a fir tree on his shoulder. Drawn by hand for ASSORTE
// in the brand red. The legs and the bob are animated by the classes in globals.css (santa-*).

const RED = "#b60016";
const RED_DARK = "#8e0011";
const FUR = "#fbf8f4";
const SKIN = "#f3c9a6";
const BOOT = "#171717";
const PINE = "#2f7a46";
const PINE_DARK = "#235e36";

function Leg({ className, shade }: { className: string; shade: string }) {
  return (
    <g className={className}>
      <rect x="55" y="84" width="11" height="24" rx="4" fill={shade} />
      <path d="M53 104 h14 q8 0 8 7 v3 h-22 z" fill={BOOT} />
    </g>
  );
}

export function SantaFigure({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <ellipse cx="62" cy="117" rx="24" ry="2.5" fill="rgba(23,23,23,0.12)" />
      <g className="santa-bob">
        <Leg className="santa-leg-back" shade={RED_DARK} />

        {/* Coat */}
        <path d="M47 60 Q61 51 75 60 L81 91 Q61 98 41 91 Z" fill={RED} />
        <path d="M41 88 Q61 95 81 88 L82 93 Q61 101 40 93 Z" fill={FUR} />
        <rect x="59" y="62" width="5" height="28" fill={FUR} />
        <rect x="44" y="74" width="34" height="6" fill={BOOT} />
        <rect x="63" y="73" width="8" height="8" rx="1.5" fill="none" stroke="#d9a62e" strokeWidth="2" />

        <Leg className="santa-leg-front" shade={RED} />

        {/* Fir tree on the shoulder: trunk in the hand, the top behind his back */}
        <g transform="translate(80 67) rotate(-76)">
          <rect x="-2.5" y="-10" width="5" height="14" rx="1" fill="#7a4a26" />
          <polygon points="-15,-9 15,-9 0,-32" fill={PINE_DARK} />
          <polygon points="-12,-23 12,-23 0,-46" fill={PINE} />
          <polygon points="-9,-37 9,-37 0,-58" fill={PINE_DARK} />
          <circle cx="-6" cy="-14" r="2" fill={RED} />
          <circle cx="5" cy="-28" r="2" fill="#d9a62e" />
          <circle cx="-3" cy="-42" r="1.8" fill={RED} />
          <path d="M0 -66 l2 4.5 4.8 .4 -3.7 3.1 1.2 4.7 -4.3 -2.6 -4.3 2.6 1.2 -4.7 -3.7 -3.1 4.8 -.4 z" fill="#e2b43c" />
        </g>

        {/* Arm holding the trunk */}
        <path d="M68 61 Q77 62 80 67" stroke={RED} strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="81" cy="68" r="4.6" fill={BOOT} />
        <path d="M74 62.5 Q78.5 63.5 79.5 68.5 L76 70 Q75 66.5 72 65.5 Z" fill={FUR} />

        {/* Head */}
        <circle cx="65" cy="44" r="9.5" fill={SKIN} />
        <path d="M54 44 Q55 63 66 66 Q78 62 77 45 Q71 51 65 49 Q59 51 54 44 Z" fill={FUR} />
        <path d="M61 49 Q66 46 71 49 Q66 51 61 49 Z" fill="#e9e3dc" />
        <circle cx="69.5" cy="41" r="1.3" fill={BOOT} />
        <circle cx="72.5" cy="45" r="2" fill="#e79a8b" />

        {/* Hat */}
        <path d="M54 36 Q55 23 65 21 Q74 21 76 35 Z" fill={RED} />
        <path d="M57 24 Q50 19 41 25 L45 28 Q51 25 58 28 Z" fill={RED} />
        <circle cx="41" cy="27" r="4.2" fill={FUR} />
        <rect x="52" y="33" width="26" height="6" rx="3" fill={FUR} />
      </g>
    </svg>
  );
}
