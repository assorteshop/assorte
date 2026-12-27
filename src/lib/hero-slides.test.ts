import { describe, expect, it } from "vitest";
import { shownHeroSlides } from "./hero-slides";

const ids = (...args: Parameters<typeof shownHeroSlides>) => shownHeroSlides(...args).map((s) => s.id);

describe("slider of the home page", () => {
  it("goes: four senses, Alex with the lemon, «Жереб»", () => {
    expect(ids(true, false, true)).toEqual(["senses", "lemon-eye", "zhereb"]);
  });
  it("leaves «Жереб» out while it is not on sale", () => {
    expect(ids(false, false, true)).toEqual(["senses", "lemon-eye"]);
  });
  it("opens with Alex when the senses are switched off", () => {
    expect(ids(true)).toEqual(["lemon-eye", "zhereb"]);
  });
});
