// Photos of Alex, the face of ASSORTE, for the full-screen first screen of the home page.
// Web copies made from AI_photo_studio/Исходники (originals untouched, metadata stripped).
// The two lemon photos go first. To change the order or a photo, edit this list.

export type HeroSlide = {
  id: string;
  /** Landscape crop for computers; null when the photo is too small to fill a wide screen. */
  desktop: string | null;
  /** Portrait photo for phones (and, without a desktop crop, the photo shown on the right on computers). */
  mobile: string;
  /** Backdrop colour taken from the photo, shown while it loads and around a portrait on computers. */
  bg: string;
  alt: string;
  /** Tailwind classes that place the photo inside the frame (phone first, then md:). */
  position?: string;
  /** Words over the photo: the brand line (default), the «Жереб» or the «Тепла п'ятниця» invitation. */
  text?: "brand" | "zhereb" | "tepla" | "senses";
  /** How long the slide stays on screen; photos use SLIDE_MS. */
  ms?: number;
};

/** A photo with one short line and one button. */
export const SLIDE_MS = 7000;

export const heroSlides: HeroSlide[] = [
  {
    id: "lemon-eye",
    desktop: "/images/home/hero/lemon-eye-d.webp",
    mobile: "/images/home/hero/lemon-eye-m.webp",
    bg: "#b85555",
    alt: "Алекс закриває око половинкою лимона",
  },
  {
    id: "lemon-chin",
    desktop: null,
    mobile: "/images/home/hero/lemon-chin-m.webp",
    bg: "#b4574f",
    alt: "Алекс тримає половинку лимона біля обличчя",
  },
  {
    id: "flowers",
    desktop: "/images/home/hero/flowers-d.webp",
    mobile: "/images/home/hero/flowers-m.webp",
    bg: "#e9715f",
    alt: "Алекс з великим букетом польових квітів",
  },
  {
    id: "tulips",
    desktop: "/images/home/hero/tulips-d.webp",
    mobile: "/images/home/hero/tulips-m.webp",
    bg: "#f3e9e5",
    alt: "Алекс усміхається з букетом червоних тюльпанів",
  },
  {
    id: "blazer",
    desktop: "/images/home/hero/blazer-d.webp",
    mobile: "/images/home/hero/blazer-m.webp",
    bg: "#3d403b",
    alt: "Алекс в оливковому жакеті",
  },
  {
    id: "golden",
    desktop: "/images/home/hero/golden-d.webp",
    mobile: "/images/home/hero/golden-m.webp",
    bg: "#3a1e08",
    alt: "Алекс у теплому вечірньому світлі",
  },
];

// «Жереб»: Alex with the craft envelope (photo studio export, AI label kept in the file metadata).
// Placement follows the photo README: phone centre 30%, computer 65% centre.
export const zherebSlide: HeroSlide = {
  id: "zhereb",
  desktop: "/images/zhereb/hero-d_2400.webp",
  mobile: "/images/zhereb/hero-m_1200.webp",
  bg: "#5a3a22",
  alt: "Дівчина в затишній вінтажній кімнаті тримає крафтовий конверт „Жереб“",
  position: "object-[50%_30%] md:object-[65%_50%]",
  text: "zhereb",
};

// «Тепла п'ятниця» (Black Friday 2026): the post's cover photo (photo studio composite, AI label in the
// file metadata). Portrait only, so on computers it stands on the right like the other portrait photos.
export const teplaSlide: HeroSlide = {
  id: "tepla",
  desktop: null,
  mobile: "/images/tepla/hero-m.webp",
  bg: "#8a6448",
  alt: "Усміхнена дівчина за столом у теплій кімнаті з кондиціонером на стіні, за вікном зима",
  position: "object-[50%_30%] md:inset-auto md:right-[6%] md:top-0 md:w-auto md:object-contain md:[mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent)]",
  text: "tepla",
};

// «Чотири відчуття»: not a photo with words but a screen of its own (SensesHero). It stays longer,
// so there is time to look around and choose a thing; while a sense is on, the slider waits.
export const sensesSlide: HeroSlide = {
  id: "senses",
  desktop: null,
  mobile: "",
  bg: "#150c07",
  alt: "",
  text: "senses",
  ms: 12000,
};

// The first screen shows «Чотири відчуття» (see home-hero.ts), the lemon at the eye, then «Жереб» and «Тепла п'ятниця» while each is on
// (the home page decides, so a slide never leads to a missing page). All other photos stay above.
export const shownHeroSlides = (zherebOn: boolean, teplaOn = false, sensesOn = false): HeroSlide[] => [
  ...(sensesOn ? [sensesSlide] : []),
  heroSlides[0],
  ...(zherebOn ? [zherebSlide] : []),
  ...(teplaOn ? [teplaSlide] : []),
];
