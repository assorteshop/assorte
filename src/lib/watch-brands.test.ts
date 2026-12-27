import { describe, expect, it } from "vitest";
import { watchShelf } from "./watch-brands";

const w = (name: string, subtype: string | null = "wrist", category: string | null = "watches") => watchShelf({ name, subtype, category });

describe("watchShelf", () => {
  it("reads the brand from the name", () => {
    expect(w("Чоловічий годинник Casio G-Shock GA-2100-1A2")).toBe("casio");
    expect(w("Pagani Design PD-1730 Gold-Black")).toBe("pagani-design");
    expect(w("SKMEI 1068 All Black")).toBe("skmei");
    expect(w("Розумний годинник Modfit Queen", "smart")).toBe("modfit");
  });
  it("keeps straps and boxes apart from the watches of that brand", () => {
    expect(w("Ремінець Casio AE-1000W", "accessories")).toBe("accessories");
  });
  it("puts an unknown brand under «Інші» and ignores other sections", () => {
    expect(w("Годинник Orient")).toBe("other");
    expect(w("Casio", null, "gifts")).toBeNull();
  });
});
