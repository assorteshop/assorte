import { describe, expect, it } from "vitest";
import { categories, decades, getGroup, subsectionLabels, groupsOf, hasDecade, hasSubsections, linksOf, typesOf } from "./categories";

describe("categories", () => {
  it("starts with the brand sections, each with a caption", () => {
    expect(categories.slice(0, 4).map((c) => [c.name, c.caption])).toEqual([
      ["Аромат", "парфуми"],
      ["Час", "годинники"],
      ["Звук", "вініл і музика"],
      ["Дотик", "шкіра"],
    ]);
    expect(categories.some((c) => (c.slug as string) === "sport")).toBe(false);
  });

  it("«Дотик» has Сумки and Рукавички with their own kinds", () => {
    expect(hasSubsections("touch")).toBe(true);
    expect(groupsOf("touch").map((g) => g.name)).toEqual(["Сумки", "Рукавички", "Аксесуари", "Майстерня"]);
    expect(typesOf("touch", "bags").map((t) => t.name)).toEqual([
      "Чоловічі сумки",
      "Жіночі сумки",
      "Дорожні сумки",
      "Рюкзаки",
    ]);
    expect(typesOf("touch", "gloves").map((t) => t.name)).toEqual(["Чоловічі рукавички", "Жіночі рукавички"]);
    expect(typesOf("touch", "accessories").map((t) => t.name)).toEqual(["Ремені", "Гаманці"]);
  });

  it("renames the older sections and gives «Звук» sub-sections with their own types", () => {
    expect(categories.slice(4).map((c) => c.name)).toEqual(["Швидкість", "Гаджет", "Подарунки", "Стиль", "Тепло"]);
    expect(categories.find((c) => c.slug === "auto")?.caption).toBe("авто і мото");
    expect(groupsOf("sound").map((g) => g.name)).toEqual(["Вініл", "Музика", "Жереб"]);
    expect(typesOf("sound", "music").map((t) => t.name)).toEqual(["Програвачі вінілових платівок", "Головки звукознімача", "Голки звукознімача"]);
  });

  it("«Вініл» has genre shelves, a «Жереб» link and decades; «Музика» has none", () => {
    expect(typesOf("sound", "vinyl").map((t) => t.name)).toEqual(["Рок", "Джаз, фанк, соул", "Класика", "Перший прес"]);
    expect(linksOf("sound", "vinyl")).toEqual([{ name: "Жереб", href: "/zhereb", group: "vinyl" }]);
    expect(linksOf("sound", "music")).toEqual([]);
    expect(linksOf("touch", "bags")).toEqual([]);
    expect(decades.map((d) => d.name)).toEqual(["50–60-ті", "70-ті", "80-ті", "90-ті", "2000-ні+"]);
    expect(hasDecade("sound", "vinyl")).toBe(true);
    expect(hasDecade("sound", "music")).toBe(false);
  });

  it("«Аромат» has Для чоловіків / Для жінок and brands as the type in both", () => {
    expect(hasSubsections("aroma")).toBe(true);
    expect(groupsOf("aroma").map((g) => [g.slug, g.name])).toEqual([["men", "Для чоловіків"], ["women", "Для жінок"]]);
    const brands = ["Dolce & Gabbana", "Giorgio Armani", "Montblanc", "Jean Paul Gaultier", "Yves Saint Laurent", "Viktor & Rolf"];
    expect(typesOf("aroma").map((t) => t.name)).toEqual(brands);
    expect(typesOf("aroma", "men").map((t) => t.name)).toEqual(brands);
    expect(typesOf("aroma", "women").map((t) => t.name)).toEqual(brands);
    expect(subsectionLabels("aroma").type).toBe("Бренд");
    expect(getGroup("aroma", "kids")).toBeUndefined();
  });

  it("keeps «Час» sub-sections and does not mix groups between sections", () => {
    expect(groupsOf("watches").map((g) => g.slug)).toEqual(["men", "women", "kids"]);
    expect(typesOf("watches", "men").map((t) => t.slug)).toEqual(["wrist", "smart", "accessories"]);
    expect(getGroup("watches", "bags")).toBeUndefined();
    expect(getGroup("touch", "men")).toBeUndefined();
    expect(hasSubsections("tech")).toBe(false);
    expect(groupsOf("tech")).toEqual([]);
  });
});

describe("hidden sections (12.12.2026)", () => {
  it("hides Швидкість, Гаджет, Стиль, Тепло from visitors but keeps them for the admin", async () => {
    const { shownCategories, getShownCategory } = await import("./categories");
    expect(shownCategories.map((c) => c.name)).toEqual(["Аромат", "Час", "Звук", "Дотик", "Подарунки"]);
    expect(getShownCategory("tech")).toBeUndefined();
    expect(getShownCategory("touch")?.name).toBe("Дотик");
    expect(categories.map((c) => c.slug)).toContain("climate");
  });
});

describe("hidden sub-sections (15.12.2026)", () => {
  it("hides «Сумки» and «Аксесуари» of «Дотик» from visitors but keeps them for the admin", async () => {
    const { groupsOf, shownGroupsOf, getShownGroup, shownTypesOf } = await import("./categories");
    expect(shownGroupsOf("touch").map((g) => g.slug)).toEqual(["gloves", "workshop"]);
    expect(groupsOf("touch").map((g) => g.slug)).toEqual(["bags", "gloves", "accessories", "workshop"]);
    expect(getShownGroup("touch", "bags")).toBeUndefined();
    expect(getShownGroup("touch", "gloves")?.name).toBe("Рукавички");
    expect(shownTypesOf("touch").map((t) => t.slug)).toEqual(["men-gloves", "women-gloves"]);
    expect(shownGroupsOf("watches")).toHaveLength(3);
  });
});

describe("«Жереб» in «Звук» (15.12.2026)", () => {
  it("is a menu item that opens /zhereb, not a catalogue page", async () => {
    const { shownGroupsOf, pageGroupsOf, groupHref, getShownGroup } = await import("./categories");
    const z = shownGroupsOf("sound").find((g) => g.slug === "zhereb")!;
    expect(groupHref("sound", z)).toBe("/zhereb");
    expect(pageGroupsOf("sound").map((g) => g.slug)).toEqual(["vinyl", "music"]);
    expect(getShownGroup("sound", "zhereb")).toBeUndefined();
    expect(groupHref("sound", pageGroupsOf("sound")[0])).toBe("/catalog/sound/vinyl");
  });
  it("sells only new records, so the page has one level", async () => {
    const { zhereb } = await import("@/content/zhereb");
    expect(zhereb.tiers.items.map((t) => t.id)).toEqual(["Нова"]);
  });
});
