// Brand sub-sections of «Час» in the admin list and the catalogue (27.12.2026). The brand is read from the product name,
// so nothing is stored in the database and a new watch lands in its brand by itself.
// A new brand = one line in `watchBrands`; until then its watches are under «Інші».

export const watchBrands = [
  { slug: "casio", name: "Casio" },
  { slug: "awarder", name: "Awarder" },
  { slug: "modfit", name: "Modfit" },
  { slug: "guardo", name: "Guardo" },
  { slug: "better", name: "Better" },
  { slug: "skmei", name: "Skmei" },
  { slug: "goodyear", name: "Goodyear" },
  { slug: "pagani-design", name: "Pagani Design" },
  { slug: "geneva", name: "Geneva" },
  { slug: "curren", name: "Curren" },
  { slug: "patriot", name: "Patriot" },
] as const;

/** All the chips: the brands, then watches of an unknown brand, then straps, boxes, glass. */
export const watchShelves: { slug: string; name: string }[] = [
  ...watchBrands,
  { slug: "other", name: "Інші" },
  { slug: "accessories", name: "Аксесуари" },
];

type Item = { name: string; category: string | null; subtype: string | null };

/** The chip a product belongs to; null outside «Час». Straps «для Casio» are accessories, not Casio watches. */
export function watchShelf(p: Item): string | null {
  if (p.category !== "watches") return null;
  if (p.subtype === "accessories") return "accessories";
  const words = ` ${p.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  return watchBrands.find((b) => words.includes(` ${b.name.toLowerCase()} `))?.slug ?? "other";
}
