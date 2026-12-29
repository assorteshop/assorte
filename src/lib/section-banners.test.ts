import { describe, expect, it } from "vitest";
import { bannerPath, bannerUrl, noBanners, parseBannersForm, readBanners, MAX_SLIDES } from "./section-banners";
import { findUnused } from "./unused-photos";

const form = (o: Record<string, unknown>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.append(k, typeof v === "string" ? v : JSON.stringify(v));
  return f;
};
const a = { product: "a-1", clip: "banners/1798466250609-6clon0.mp4", picture: "banners/1798466251552-bu08pk.jpg" };

describe("section banners", () => {
  it("form → storage → page", () => {
    const r = parseBannersForm(form({ strip_text: " Новий  аромат ", strip_href: "/products/a-1", strip_picture: a.picture, strip_phone: a.picture, slides: [a, { product: "", clip: "", picture: "" }, { product: "b", clip: "", picture: "" }], side: "b" }));
    expect(r).toEqual({ value: { strip: { text: "Новий аромат", href: "/products/a-1", picture: a.picture, phone: a.picture }, slides: [a, { product: "b", clip: "", picture: "" }], side: "b" } });
    if ("value" in r) expect(readBanners(JSON.stringify(r.value))).toEqual(r.value);
  });
  it("reads the first version, where a slide was just a product", () => {
    expect(readBanners('{"slides":["a-1"]}').slides).toEqual([{ product: "a-1", clip: "", picture: "" }]);
  });
  it("refuses bad input", () => {
    expect(parseBannersForm(form({ strip_text: "x".repeat(91) }))).toHaveProperty("error");
    expect(parseBannersForm(form({ strip_href: "//evil.test" }))).toHaveProperty("error");
    expect(parseBannersForm(form({ strip_href: "javascript:alert(1)" }))).toHaveProperty("error");
    expect(parseBannersForm(form({ strip_picture: "https://evil.test/a.jpg" }))).toHaveProperty("error");
    expect(parseBannersForm(form({ strip_phone: "other/a.jpg" }))).toHaveProperty("error");
    expect(parseBannersForm(form({ slides: "{" }))).toHaveProperty("error");
    expect(parseBannersForm(form({ slides: [{ ...a, product: "" }] }))).toHaveProperty("error");
    expect(parseBannersForm(form({ slides: [{ ...a, clip: "https://evil.test/a.mp4" }] }))).toHaveProperty("error");
  });
  it("nothing or rubbish stored = no banners", () => {
    for (const v of [null, "", "{", "[]", "null", '{"slides":5,"side":{}}', '{"slides":[null,5,{}]}']) expect(readBanners(v)).toEqual(noBanners);
  });
  it("the longest set fits the 3000 characters of the row", () => {
    const slides = Array.from({ length: MAX_SLIDES }, () => ({ ...a, product: "x".repeat(80) }));
    expect(JSON.stringify({ strip: { text: "я".repeat(90), href: "/products/" + "x".repeat(80), picture: a.picture, phone: a.picture }, slides, side: "x".repeat(80) }).length).toBeLessThan(3000);
  });
  it("short path ↔ full address, and the cleanup keeps banner files", () => {
    expect(bannerPath(bannerUrl(a.clip))).toBe(a.clip);
    const row = JSON.stringify([{ key: "banners_aroma", value: JSON.stringify({ slides: [a] }) }]);
    const old = (name: string) => ({ name, size: 1, createdAt: "2026-01-01T00:00:00Z" });
    expect(findUnused([old(a.clip), old(a.picture), old("banners/1-zz.mp4")], [row]).map((f) => f.name)).toEqual(["banners/1-zz.mp4"]);
  });
});
