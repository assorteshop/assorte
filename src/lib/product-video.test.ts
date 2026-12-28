import { describe, expect, it } from "vitest";
import { parseVideoForm, shownVideo } from "./product-video";

const v = { url: "https://x.test/a.mp4", poster: "https://x.test/a.jpg", price: 5590 };
const form = (o: Record<string, string>) => parseVideoForm((k) => o[k] ?? "");

describe("shownVideo", () => {
  it("shows the clip only while the price inside it is right", () => {
    expect(shownVideo({ price_uah: 5590, video: v })).toEqual(v);
    expect(shownVideo({ price_uah: 4990, video: v })).toBeNull();
    expect(shownVideo({ price_uah: 4990, video: { ...v, price: null } })?.url).toBe(v.url);
    expect(shownVideo({ price_uah: 1 })).toBeNull();
    expect(shownVideo({ price_uah: 1, video: null })).toBeNull();
  });
});

describe("parseVideoForm", () => {
  it("reads the form, empty = no clip", () => {
    expect(form({ video_url: v.url, video_poster: v.poster, video_price: "5 590" })).toEqual({ value: v });
    expect(form({ video_url: v.url })).toEqual({ value: { url: v.url, poster: null, price: null } });
    expect(form({ video_price: "5590" })).toEqual({ value: null });
  });
  it("refuses strange addresses and prices", () => {
    expect(form({ video_url: "javascript:alert(1)" })).toHaveProperty("error");
    expect(form({ video_url: v.url, video_price: "дорого" })).toHaveProperty("error");
  });
});
