import { describe, expect, it } from "vitest";
import { aromaTune, touchTune } from "./tunes";

describe("melodies of the first screen", () => {
  it.each([["aroma", aromaTune], ["touch", touchTune]])("%s: notes stay inside the bar and never overlap", (_, tune) => {
    for (const bar of tune.bars) {
      let end = 0;
      for (const [beat, midi, length] of bar.melody) {
        expect(beat).toBeGreaterThanOrEqual(end - 0.001);
        end = beat + length;
        expect(end).toBeLessThanOrEqual(4.001);
        expect(midi).toBeGreaterThanOrEqual(55);
        expect(midi).toBeLessThanOrEqual(80);
      }
    }
  });
});
