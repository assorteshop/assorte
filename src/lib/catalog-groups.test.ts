import { describe, expect, it } from "vitest";
import { shownCategories as categories } from "./categories";
import { groupByCategory } from "./catalog-groups";

const p = (id: string, category: string) => ({ id, category });

describe("«Усі товари» grouped by section", () => {
  it("follows the section menu order, not the product order", () => {
    const first = categories[0].slug;
    const second = categories[1].slug;
    const groups = groupByCategory([p("a", second), p("b", first)]);
    expect(groups.map((g) => g.category.slug)).toEqual([first, second]);
  });
  it("shows a few from each section and counts them all", () => {
    const s = categories[0].slug;
    const groups = groupByCategory([p("1", s), p("2", s), p("3", s), p("4", s), p("5", s)], 3);
    expect(groups[0].products.map((x) => x.id)).toEqual(["1", "2", "3"]);
    expect(groups[0].total).toBe(5);
  });
  it("leaves out empty sections and unknown ones", () => {
    const groups = groupByCategory([p("x", "sport")]);
    expect(groups).toEqual([]);
  });
});
