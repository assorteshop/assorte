import { describe, expect, it } from "vitest";
import { categories } from "./categories";
import { clock, daylight, EVENING, MORNING } from "./daylight";
import { senses } from "@/content/senses";

describe("«Час»: light of the room", () => {
  it("is full in the morning and gone in the evening", () => {
    expect(daylight(7)).toBe(1);
    expect(daylight(MORNING)).toBe(1);
    expect(daylight(16.5)).toBeCloseTo(0.5);
    expect(daylight(EVENING)).toBe(0);
  });
  it("shows the hour as a clock and never «60» minutes", () => {
    expect(clock(9.25)).toBe("09:15");
    expect(clock(21)).toBe("21:00");
    expect(clock(12.9999)).toBe("13:00");
  });
});

describe("buttons of the first screen", () => {
  it("lead only to sections that are shown on the site", () => {
    const shown = categories.filter((c) => !c.hidden).map((c) => c.slug);
    for (const s of senses) expect(shown).toContain(s.category);
  });
});
