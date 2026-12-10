import { describe, expect, it } from "vitest";
import { parseVinylInfo, passportRows, spotifyEmbedUrl, tracklistLines, vinylMoods } from "./vinyl";

const form = (v: Record<string, string>) => (k: string) => v[k] ?? "";

describe("vinyl card", () => {
  it("turns Spotify album links into the official player and refuses anything else", () => {
    expect(spotifyEmbedUrl("https://open.spotify.com/album/4z6Xb8yKBp3fMXm1hBwnrH?si=abc")).toBe(
      "https://open.spotify.com/embed/album/4z6Xb8yKBp3fMXm1hBwnrH?utm_source=generator",
    );
    expect(spotifyEmbedUrl("https://open.spotify.com/intl-uk/album/4z6Xb8yKBp3fMXm1hBwnrH")).toContain("/embed/album/");
    expect(spotifyEmbedUrl("http://open.spotify.com/album/4z6Xb8yKBp3fMXm1hBwnrH")).toBeNull();
    expect(spotifyEmbedUrl("https://evil.com/album/4z6Xb8yKBp3fMXm1hBwnrH")).toBeNull();
    expect(spotifyEmbedUrl("https://open.spotify.com/artist/4z6Xb8yKBp3fMXm1hBwnrH")).toBeNull();
    expect(spotifyEmbedUrl("not a link")).toBeNull();
  });

  it("shows only filled passport rows, pressing year and country together", () => {
    expect(passportRows({ original_year: 1985, press_year: 2020, press_country: "Нідерланди", weight: "180 г" })).toEqual([
      { name: "Оригінал", value: "1985" },
      { name: "Цей прес", value: "2020, Нідерланди" },
      { name: "Вага", value: "180 г" },
    ]);
    expect(passportRows(null)).toEqual([]);
  });

  it("splits the tracklist by lines and skips empty ones", () => {
    expect(tracklistLines("A1 So Far Away\n\n  A2 Money for Nothing \r\n")).toEqual(["A1 So Far Away", "A2 Money for Nothing"]);
  });

  it("moods are the «Жереб» ones without «Чистий жереб»", () => {
    expect(vinylMoods).toEqual(["Дощова неділя", "Нічна дорога", "Гучно на кухні", "Перемотка", "Своє"]);
  });

  it("parses the admin form: empty is null, bad values give an error", () => {
    expect(parseVinylInfo(form({}))).toEqual({ value: null });
    expect(parseVinylInfo(form({ original_year: "1985", label: "Vertigo", mood: "Нічна дорога" }))).toEqual({
      value: { original_year: 1985, label: "Vertigo", mood: "Нічна дорога" },
    });
    expect(parseVinylInfo(form({ original_year: "85" }))).toHaveProperty("error");
    expect(parseVinylInfo(form({ spotify_url: "https://youtube.com/x" }))).toHaveProperty("error");
    expect(parseVinylInfo(form({ mood: "Чистий жереб" }))).toHaveProperty("error");
    expect(parseVinylInfo(form({ weight: "x".repeat(41) }))).toEqual({ error: "«Вага»: до 40 символів." });
  });
});
