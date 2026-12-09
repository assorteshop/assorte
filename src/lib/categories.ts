export type CategorySlug = "aroma" | "watches" | "sound" | "touch" | "tech" | "gifts" | "style" | "climate" | "auto";

export type Category = {
  slug: CategorySlug;
  name: string;
  /** Small caption next to the name on the section buttons and under the page title (e.g. «парфуми»). */
  caption?: string;
  eyebrow: string;
  description: string;
};

// The four brand sections come first, in the brand order «Аромат · Час · Звук · Дотик» (9.12.2026);
// then «Швидкість», then the other older sections (renamed 9.12.2026: Гаджет, Стиль, Тепло, Швидкість; slugs and addresses unchanged).
export const categories: Category[] = [
  {
    slug: "aroma",
    name: "Аромат",
    caption: "парфуми",
    eyebrow: "Аромат",
    description: "Парфуми та ароматні ритуали.",
  },
  {
    slug: "watches",
    name: "Час",
    caption: "годинники",
    eyebrow: "Годинники",
    description: "Наручні та смарт-годинники для чоловіків, жінок і дітей, аксесуари до них.",
  },
  {
    slug: "sound",
    name: "Звук",
    caption: "вініл і музика",
    eyebrow: "Звук",
    description: "Вінілові платівки та все для музики вдома.",
  },
  {
    slug: "touch",
    name: "Дотик",
    caption: "шкіра",
    eyebrow: "Дотик",
    description: "Шкіряні сумки, рюкзаки та рукавички.",
  },
  {
    slug: "auto",
    name: "Швидкість",
    caption: "авто і мото",
    eyebrow: "Auto & Moto",
    description: "Корисні аксесуари та речі для автомобіля й мотоцикла.",
  },
  {
    slug: "tech",
    name: "Гаджет",
    eyebrow: "Tech & Gadgets",
    description:
      "Незвичайні корисні гаджети: повербанки, органайзери для техніки, компактні пристрої для щоденного життя. Ставка на дизайн і користь.",
  },
  {
    slug: "gifts",
    name: "Подарунки",
    eyebrow: "Подарунки",
    description:
      "Незвичайні подарунки, головоломки, механічні скриньки та оригінальні речі.",
  },
  {
    slug: "style",
    name: "Стиль",
    eyebrow: "Style & Comfort",
    description:
      "Практичні аксесуари, сумки-муфти, речі для комфорту та сезонні знахідки.",
  },
  {
    slug: "climate",
    name: "Тепло",
    eyebrow: "Climate",
    description:
      "Техніка для комфортного клімату вдома й в офісі: обігрів, охолодження та свіже повітря.",
  },
];

// Sections with sub-sections, two levels, stored on products as `audience` and `subtype`
// (names kept from the first such section, watches; see supabase/migration-watches.sql and
// migration-brand-sections.sql):
//   level 1 «group» (column audience) has its own page: /catalog/watches/men, /catalog/touch/bags;
//   level 2 «type» (column subtype) is a row of switches on the page.
// «Час»:   Для кого — Чоловікам / Жінкам / Дитячі; Тип — Наручні / Смарт / Аксесуари.
// «Дотик»: Сумки — Чоловічі / Жіночі / Дорожні сумки / Рюкзаки; Рукавички — Чоловічі / Жіночі.
// «Звук»:  Вініл / Музика (one level only: no «type», subtype stays empty).
export type Audience = "men" | "women" | "kids" | "bags" | "gloves" | "vinyl" | "music";
export type Subtype =
  | "wrist" | "smart" | "accessories"
  | "men-bags" | "women-bags" | "travel-bags" | "backpacks"
  | "men-gloves" | "women-gloves";

export type Group = { slug: Audience; name: string };
export type TypeItem = { slug: Subtype; name: string; group?: Audience };
type Subsections = { groupLabel: string; typeLabel: string; groups: Group[]; types: TypeItem[] };

const subsections: Partial<Record<CategorySlug, Subsections>> = {
  watches: {
    groupLabel: "Для кого",
    typeLabel: "Тип",
    groups: [
      { slug: "men", name: "Чоловікам" },
      { slug: "women", name: "Жінкам" },
      { slug: "kids", name: "Дитячі" },
    ],
    types: [
      { slug: "wrist", name: "Наручні" },
      { slug: "smart", name: "Смарт" },
      { slug: "accessories", name: "Аксесуари" },
    ],
  },
  sound: {
    groupLabel: "Розділ",
    typeLabel: "Вид",
    groups: [
      { slug: "vinyl", name: "Вініл" },
      { slug: "music", name: "Музика" },
    ],
    types: [],
  },
  touch: {
    groupLabel: "Розділ",
    typeLabel: "Вид",
    groups: [
      { slug: "bags", name: "Сумки" },
      { slug: "gloves", name: "Рукавички" },
    ],
    types: [
      { slug: "men-bags", name: "Чоловічі сумки", group: "bags" },
      { slug: "women-bags", name: "Жіночі сумки", group: "bags" },
      { slug: "travel-bags", name: "Дорожні сумки", group: "bags" },
      { slug: "backpacks", name: "Рюкзаки", group: "bags" },
      { slug: "men-gloves", name: "Чоловічі рукавички", group: "gloves" },
      { slug: "women-gloves", name: "Жіночі рукавички", group: "gloves" },
    ],
  },
};

/** Categories that have sub-sections («Час», «Звук», «Дотик»). */
export const hasSubsections = (slug: string | null | undefined) => Boolean(slug && slug in subsections);

const subsectionsOf = (category: string | null | undefined) =>
  category ? subsections[category as CategorySlug] : undefined;

/** Level 1 of a category («Для кого» for «Час», «Сумки / Рукавички» for «Дотик»). */
export const groupsOf = (category: string | null | undefined): Group[] => subsectionsOf(category)?.groups ?? [];

/** Level 2 of a category; with a group, only the types of that group. */
export const typesOf = (category: string | null | undefined, group?: string | null): TypeItem[] =>
  (subsectionsOf(category)?.types ?? []).filter((t) => !group || !t.group || t.group === group);

/** Labels for the admin form and navigation: «Для кого» / «Тип» or «Розділ» / «Вид». */
export const subsectionLabels = (category: string | null | undefined) => ({
  group: subsectionsOf(category)?.groupLabel ?? "Підрозділ",
  type: subsectionsOf(category)?.typeLabel ?? "Тип",
});

export const getGroup = (category: string | null | undefined, slug: string | null | undefined) =>
  groupsOf(category).find((g) => g.slug === slug);

export const getCategory = (slug: string) =>
  categories.find((c) => c.slug === slug);
