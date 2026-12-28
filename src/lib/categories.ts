export type CategorySlug = "aroma" | "watches" | "sound" | "touch" | "tech" | "gifts" | "style" | "climate" | "auto";

export type Category = {
  slug: CategorySlug;
  name: string;
  /** Small caption next to the name on the section buttons and under the page title (e.g. «парфуми»). */
  caption?: string;
  eyebrow: string;
  description: string;
  /** Hidden from the site (menus, «Усі товари», section pages, sitemap) but kept with its products; the admin still sees it. */
  hidden?: boolean;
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
    hidden: true, // hidden 12.12.2026 at the founder's request, not deleted
    name: "Швидкість",
    caption: "авто і мото",
    eyebrow: "Auto & Moto",
    description: "Корисні аксесуари та речі для автомобіля й мотоцикла.",
  },
  {
    slug: "tech",
    hidden: true, // hidden 12.12.2026 at the founder's request, not deleted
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
    hidden: true, // hidden 12.12.2026 at the founder's request, not deleted
    name: "Стиль",
    eyebrow: "Style & Comfort",
    description:
      "Практичні аксесуари, сумки-муфти, речі для комфорту та сезонні знахідки.",
  },
  {
    slug: "climate",
    hidden: true, // hidden 12.12.2026 at the founder's request, not deleted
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
// «Дотик»: Сумки — Чоловічі / Жіночі / Дорожні сумки / Рюкзаки; Рукавички — Чоловічі / Жіночі;
//          Аксесуари — Ремені / Гаманці (12.12.2026).
//          Майстерня — handmade bags made to order (12.12.2026), no kinds; see src/lib/handmade.ts.
// «Аромат»: Для чоловіків / Для жінок (audience men / women); Бренд — Dolce & Gabbana / Giorgio Armani /
//          Montblanc / Jean Paul Gaultier / Yves Saint Laurent / Viktor & Rolf (15–28.12.2026, subtype, for both groups; supabase/migration-aroma-brands.sql).
// «Звук»:  Вініл — Рок / Джаз, фанк, соул / Класика / Перший прес (+ a «Жереб» link to /zhereb); Музика — Програвачі вінілових платівок / Головки звукознімача / Голки звукознімача.
export type Audience = "men" | "women" | "kids" | "bags" | "gloves" | "accessories" | "workshop" | "vinyl" | "music" | "zhereb";
export type Subtype =
  | "wrist" | "smart" | "accessories"
  | "men-bags" | "women-bags" | "travel-bags" | "backpacks"
  | "men-gloves" | "women-gloves"
  | "belts" | "wallets"
  | "rock" | "jazz-funk-soul" | "classical" | "first-press"
  | "turntables" | "cartridges" | "styli"
  | "dolce-gabbana" | "giorgio-armani" | "montblanc" | "jean-paul-gaultier" | "yves-saint-laurent" | "viktor-rolf";

export type Group = {
  slug: Audience;
  name: string;
  /** Hidden from the site (menus, its page, kind switches, sitemap); the admin still lists it. */
  hidden?: boolean;
  /** A menu item that opens its own page instead of /catalog/<section>/<group> («Жереб» → /zhereb). */
  href?: string;
};
export type TypeItem = { slug: Subtype; name: string; group?: Audience };
/** A switch in the row that opens another page instead of filtering («Жереб» in «Вініл»). */
export type TypeLink = { name: string; href: string; group: Audience };
type Subsections = { groupLabel: string; typeLabel: string; groups: Group[]; types: TypeItem[]; links?: TypeLink[] };

const subsections: Partial<Record<CategorySlug, Subsections>> = {
  // 10.12.2026: «Аромат» — Для чоловіків / Для жінок.
  // 15.12.2026: brands as the «type» (no group, so the same row on «Усі», «Для чоловіків» and «Для жінок»).
  // A new brand = a line here + supabase SQL that rewrites products_subtype_check with the full list.
  aroma: {
    groupLabel: "Для кого",
    typeLabel: "Бренд",
    groups: [
      { slug: "men", name: "Для чоловіків" },
      { slug: "women", name: "Для жінок" },
    ],
    types: [
      { slug: "dolce-gabbana", name: "Dolce & Gabbana" },
      { slug: "giorgio-armani", name: "Giorgio Armani" },
      { slug: "montblanc", name: "Montblanc" },
      { slug: "jean-paul-gaultier", name: "Jean Paul Gaultier" }, // 16.12.2026
      { slug: "yves-saint-laurent", name: "Yves Saint Laurent" }, // 16.12.2026
      { slug: "viktor-rolf", name: "Viktor & Rolf" }, // 28.12.2026
    ],
  },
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
      // 15.12.2026: «Жереб» products (article ZHEREB) are kept here in the admin; on the site it is its own page.
      { slug: "zhereb", name: "Жереб", href: "/zhereb" },
    ],
    // 10.12.2026: genre shelves in «Вініл». «Жереб» has its own page, so it is a link, not a filter.
    types: [
      { slug: "rock", name: "Рок", group: "vinyl" },
      { slug: "jazz-funk-soul", name: "Джаз, фанк, соул", group: "vinyl" },
      { slug: "classical", name: "Класика", group: "vinyl" },
      // 24.12.2026: collectible records (first pressings), a shelf of «Вініл».
      { slug: "first-press", name: "Перший прес", group: "vinyl" },
      // 27.12.2026: «Музика» (supabase/migration-music-shelves.sql).
      { slug: "turntables", name: "Програвачі вінілових платівок", group: "music" },
      { slug: "cartridges", name: "Головки звукознімача", group: "music" },
      { slug: "styli", name: "Голки звукознімача", group: "music" },
    ],
    links: [{ name: "Жереб", href: "/zhereb", group: "vinyl" }],
  },
  touch: {
    groupLabel: "Розділ",
    typeLabel: "Вид",
    groups: [
      { slug: "bags", name: "Сумки", hidden: true }, // hidden 15.12.2026 at the founder's request (products deleted)
      { slug: "gloves", name: "Рукавички" },
      { slug: "accessories", name: "Аксесуари", hidden: true }, // hidden 15.12.2026 at the founder's request (products deleted)
      { slug: "workshop", name: "Майстерня" },
    ],
    types: [
      { slug: "men-bags", name: "Чоловічі сумки", group: "bags" },
      { slug: "women-bags", name: "Жіночі сумки", group: "bags" },
      { slug: "travel-bags", name: "Дорожні сумки", group: "bags" },
      { slug: "backpacks", name: "Рюкзаки", group: "bags" },
      { slug: "men-gloves", name: "Чоловічі рукавички", group: "gloves" },
      { slug: "women-gloves", name: "Жіночі рукавички", group: "gloves" },
      { slug: "belts", name: "Ремені", group: "accessories" },
      { slug: "wallets", name: "Гаманці", group: "accessories" },
    ],
  },
};

/** Categories that have sub-sections («Аромат», «Час», «Звук», «Дотик»). */
export const hasSubsections = (slug: string | null | undefined) => Boolean(slug && slug in subsections);

const subsectionsOf = (category: string | null | undefined) =>
  category ? subsections[category as CategorySlug] : undefined;

/** Level 1 of a category («Для кого» for «Час», «Сумки / Рукавички» for «Дотик»). */
export const groupsOf = (category: string | null | undefined): Group[] => subsectionsOf(category)?.groups ?? [];

/** Level 2 of a category; with a group, only the types of that group. */
export const typesOf = (category: string | null | undefined, group?: string | null): TypeItem[] =>
  (subsectionsOf(category)?.types ?? []).filter((t) => !group || !t.group || t.group === group);

/** Switches that lead to another page, for this group only. */
export const linksOf = (category: string | null | undefined, group?: string | null): TypeLink[] =>
  (subsectionsOf(category)?.links ?? []).filter((l) => l.group === group);

// «Епоха» of a record: the decade of the original release (for classical, of the recording),
// stored on products as `decade` (supabase/migration-vinyl-shelves.sql). A filter, not a menu section.
export const decades = [
  { slug: "50-60s", name: "50–60-ті" },
  { slug: "70s", name: "70-ті" },
  { slug: "80s", name: "80-ті" },
  { slug: "90s", name: "90-ті" },
  { slug: "2000s", name: "2000-ні+" },
] as const;
export type Decade = (typeof decades)[number]["slug"];

/** Only vinyl records carry a decade. */
export const hasDecade = (category: string | null | undefined, group: string | null | undefined) =>
  category === "sound" && group === "vinyl";

/** Labels for the admin form and navigation: «Для кого» / «Тип» or «Розділ» / «Вид». */
export const subsectionLabels = (category: string | null | undefined) => ({
  group: subsectionsOf(category)?.groupLabel ?? "Підрозділ",
  type: subsectionsOf(category)?.typeLabel ?? "Тип",
});

/** The sub-sections visitors see: everything except the hidden ones. The admin keeps using `groupsOf`. */
export const shownGroupsOf = (category: string | null | undefined): Group[] => groupsOf(category).filter((g) => !g.hidden);

/** Kinds visitors see: those of the shown sub-sections only. */
export const shownTypesOf = (category: string | null | undefined, group?: string | null): TypeItem[] => {
  const shown = new Set(shownGroupsOf(category).map((g) => g.slug));
  return typesOf(category, group).filter((t) => !t.group || shown.has(t.group));
};

/** Sub-sections that have a catalogue page /catalog/<section>/<group> (not hidden, not a link elsewhere). */
export const pageGroupsOf = (category: string | null | undefined): Group[] => shownGroupsOf(category).filter((g) => !g.href);

/** Where a sub-section's menu item leads. */
export const groupHref = (category: string, g: Group) => g.href ?? `/catalog/${category}/${g.slug}`;

/** A sub-section page that visitors may open (exists, not hidden, not a link elsewhere). */
export const getShownGroup = (category: string | null | undefined, slug: string | null | undefined) =>
  pageGroupsOf(category).find((g) => g.slug === slug);

export const getGroup = (category: string | null | undefined, slug: string | null | undefined) =>
  groupsOf(category).find((g) => g.slug === slug);

export const getCategory = (slug: string) =>
  categories.find((c) => c.slug === slug);

/** The sections visitors see: everything except the hidden ones. Admin forms keep using `categories`. */
export const shownCategories = categories.filter((c) => !c.hidden);

/** A section page that visitors may open (exists and is not hidden). */
export const getShownCategory = (slug: string) => shownCategories.find((c) => c.slug === slug);
