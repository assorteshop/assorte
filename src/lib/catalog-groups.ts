import { shownCategories, type Category } from "./categories";

// «Усі товари» shows the products section by section (Аромат, Час, Звук…) in the order of the
// section menu, a few from each, instead of one mixed list. Empty sections are left out;
// products of an unknown section are not shown here (they stay in search and their own pages).
export const PER_SECTION = 3;

export type CatalogGroup<P> = { category: Category; products: P[]; total: number };

export function groupByCategory<P extends { category: string | null }>(products: P[], perSection = PER_SECTION): CatalogGroup<P>[] {
  return shownCategories
    .map((category) => {
      const all = products.filter((p) => p.category === category.slug);
      return { category, products: all.slice(0, perSection), total: all.length };
    })
    .filter((g) => g.total > 0);
}
