import { describe, expect, it, vi } from "vitest";

vi.mock("./supabase", () => ({ supabase: null }));
vi.mock("next/cache", () => ({ cacheLife: () => {}, cacheTag: () => {} }));

describe("products of hidden sections", () => {
  it("are left out of search, «Новинки» and «Популярні»; products of shown sections and without a section stay", async () => {
    const { withoutHiddenSections } = await import("./products");
    const rows = [
      { id: "1", category: "tech" },
      { id: "2", category: "climate" },
      { id: "3", category: "touch" },
      { id: "4", category: null },
      { id: "5", category: "auto" },
      { id: "6", category: "style" },
      { id: "7", category: "gifts" },
    ];
    expect(withoutHiddenSections(rows).map((r) => r.id)).toEqual(["3", "4", "7"]);
  });
});
