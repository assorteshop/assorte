import { describe, expect, it } from "vitest";
import { isNewYearSeason, santaPause } from "./new-year";

describe("new year season", () => {
  it("is on from 1 December to 14 January", () => {
    expect(isNewYearSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isNewYearSeason(new Date(2026, 11, 31))).toBe(true);
    expect(isNewYearSeason(new Date(2027, 0, 1))).toBe(true);
    expect(isNewYearSeason(new Date(2027, 0, 14, 23, 59))).toBe(true);
  });
  it("is off the rest of the year", () => {
    expect(isNewYearSeason(new Date(2026, 10, 30))).toBe(false);
    expect(isNewYearSeason(new Date(2027, 0, 15))).toBe(false);
    expect(isNewYearSeason(new Date(2027, 6, 1))).toBe(false);
  });
  it("pauses Santa for 5–10 seconds", () => {
    expect(santaPause(0)).toBe(5000);
    expect(santaPause(1)).toBe(10000);
  });
});
