import { describe, expect, it } from "vitest";
import { byFolder, findUnused } from "./unused-photos";
import { removeUnusedBatch, scanPhotos } from "./unused-photos-server";

const now = Date.parse("2026-12-28T12:00:00Z");
const f = (name: string, createdAt = "2026-11-01T00:00:00Z") => ({ name, size: 100, createdAt });
const U = "https://x.supabase.co/storage/v1/object/public/products/";
const names = (files: ReturnType<typeof f>[], texts: string[]) => findUnused(files, texts, now).map((x) => x.name);

describe("findUnused", () => {
  it("keeps photos of products, articles and drafts, whatever the address looks like", () => {
    const texts = [
      JSON.stringify({ image_url: `${U}casio/1-a.jpg`, images: [`${U}casio/2-b.webp`], is_published: false }),
      JSON.stringify({ body: `<img src="${U}articles/x/3-c.png" alt="">` }),
      JSON.stringify({ url: `https://wsrv.nl/?url=${encodeURIComponent(`${U}z/4-d.jpg`)}&w=800` }),
      JSON.stringify({ image_url: `${U}misc/${encodeURIComponent("Фото 1 (2).jpg")}` }),
    ];
    const kept = ["casio/1-a.jpg", "casio/2-b.webp", "articles/x/3-c.png", "z/4-d.jpg", "misc/Фото 1 (2).jpg"];
    expect(names([...kept, "tech/9-z.jpg", "misc/Старе (3).jpg"].map((n) => f(n)), texts)).toEqual(["tech/9-z.jpg", "misc/Старе (3).jpg"]);
  });
  it("keeps fresh uploads, files without a date and folder markers", () => {
    expect(names([f("a/1.jpg", "2026-12-25T00:00:00Z"), f("a/2.jpg", ""), f("a/.emptyFolderPlaceholder")], ["{}"])).toEqual([]);
  });
  it("groups by the product folder", () => {
    expect(byFolder([f("a/1.jpg"), f("b/1.jpg"), f("b/2.jpg")]).map((x) => [x.folder, x.count])).toEqual([["b", 2], ["a", 1]]);
  });
});

function fake({ products = 1500, fail = "", files = 2500 } = {}) {
  let store = Array.from({ length: files }, (_, i) => ({ name: `p${i}/${i}-x.jpg`, key: `p${i}/${i}-x.jpg`, created_at: "2026-01-01T00:00:00Z", metadata: { size: 10 } }));
  const rows: Record<string, object[]> = { products: Array.from({ length: products }, (_, i) => ({ id: i, image_url: `${U}p${i}/${i}-x.jpg` })) };
  const removed: string[] = [];
  const from = (t: string) => {
    const err = fail === t ? { message: "boom" } : null;
    const all = Promise.resolve({ data: err ? null : (rows[t] ?? []), error: err });
    return { select: () => Object.assign(all, { order: () => ({ range: async (a: number, b: number) => ({ data: err ? null : (rows[t] ?? []).slice(a, b + 1), error: err }) }) }) };
  };
  const bucket = {
    listV2: async ({ limit, cursor }: { limit: number; cursor?: string }) => {
      const a = Number(cursor ?? 0);
      return { data: { objects: store.slice(a, a + limit), folders: [], hasNext: a + limit < store.length, nextCursor: String(a + limit) }, error: null };
    },
    remove: async (n: string[]) => {
      removed.push(...n);
      store = store.filter((x) => !n.includes(x.name));
      return { data: n.map((name) => ({ name })), error: null };
    },
  };
  return { client: { from, storage: { from: () => bucket } } as never, removed };
}

describe("cleaning the storage", () => {
  it("reads every page and removes only unused files, in parts", async () => {
    const { client, removed } = fake();
    expect((await scanPhotos(client)).unused).toHaveLength(1000);
    expect(await removeUnusedBatch(client)).toEqual({ removed: 500, left: 500 });
    expect(await removeUnusedBatch(client)).toEqual({ removed: 500, left: 0 });
    expect(await removeUnusedBatch(client)).toEqual({ removed: 0, left: 0 });
    expect(removed.every((n) => Number(n.slice(1).split("/")[0]) >= 1500)).toBe(true);
  });
  it.each(["products", "articles", "home_banners", "site_settings"])("removes nothing when «%s» cannot be read", async (fail) => {
    const { client, removed } = fake({ fail });
    await expect(removeUnusedBatch(client)).rejects.toThrow();
    expect(removed).toEqual([]);
  });
  it("removes nothing when there are no products", async () => {
    const { client, removed } = fake({ products: 0 });
    await expect(removeUnusedBatch(client)).rejects.toThrow("порожній");
    expect(removed).toEqual([]);
  });
});
