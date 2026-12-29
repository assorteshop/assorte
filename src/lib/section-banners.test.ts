import { describe, expect, it } from "vitest";
import { noBanners, parseBannersForm, readBanners } from "./section-banners";

const form = (rows: [string, string][]) => {
  const f = new FormData();
  rows.forEach(([k, v]) => f.append(k, v));
  return f;
};

describe("section banners", () => {
  it("form → storage → page", () => {
    const r = parseBannersForm(form([["strip_text", " Новий  аромат "], ["strip_href", "/products/a-1"], ["slide", "a-1"], ["slide", ""], ["slide", "b"], ["side", "b"]]));
    expect(r).toEqual({ value: { strip: { text: "Новий аромат", href: "/products/a-1" }, slides: ["a-1", "b"], side: "b" } });
    if ("value" in r) expect(readBanners(JSON.stringify(r.value))).toEqual(r.value);
  });
  it("refuses bad input", () => {
    expect(parseBannersForm(form([["strip_text", "x".repeat(91)]]))).toHaveProperty("error");
    expect(parseBannersForm(form([["strip_href", "//evil.test"]]))).toHaveProperty("error");
    expect(parseBannersForm(form([["strip_href", "javascript:alert(1)"]]))).toHaveProperty("error");
    expect(parseBannersForm(form([["slide", "a"], ["slide", "a"]]))).toHaveProperty("error");
  });
  it("nothing or rubbish stored = no banners", () => {
    for (const v of [null, "", "{", "[]", "null", '{"slides":5,"side":{}}']) expect(readBanners(v)).toEqual(noBanners);
  });
});
