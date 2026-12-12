import { describe, expect, it } from "vitest";
import { groupsOf, typesOf } from "./categories";
import { HANDMADE_NOTE, isHandmade } from "./handmade";

describe("«Дотик → Майстерня»", () => {
  it("is the fourth sub-section of «Дотик», without kinds", () => {
    expect(groupsOf("touch").map((g) => g.name)).toEqual(["Сумки", "Рукавички", "Аксесуари", "Майстерня"]);
    expect(typesOf("touch", "workshop")).toEqual([]);
  });
  it("marks only its products as handmade, with the making time", () => {
    expect(isHandmade({ category: "touch", audience: "workshop" })).toBe(true);
    expect(isHandmade({ category: "touch", audience: "bags" })).toBe(false);
    expect(isHandmade({ category: "watches", audience: "workshop" })).toBe(false);
    expect(HANDMADE_NOTE).toBe("Ручна робота · виготовлення 5–10 днів");
  });
});
