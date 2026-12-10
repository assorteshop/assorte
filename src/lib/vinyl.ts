// The vinyl product card (10.12.2026): edition passport, «Кому підійде», tracklist, Spotify player
// and the «Жереб» mood, stored on products as one optional JSON column `vinyl`
// (supabase/migration-vinyl-card.sql). Every field is optional: an empty field is not shown.
// No audio of our own: listening is only through the official Spotify player (licensing).
import { zhereb } from "@/content/zhereb";

export type VinylInfo = {
  /** Year the album first came out. */
  original_year?: number;
  /** Year and country of this pressing. */
  press_year?: number;
  press_country?: string;
  label?: string;
  catalog_no?: string;
  /** «180 г». */
  weight?: string;
  /** «Чорний», «Прозорий жовтий». */
  color?: string;
  /** «New, Sealed», «VG+ / NM». */
  condition?: string;
  /** «Кому підійде»: one or two sentences. */
  for_whom?: string;
  /** One track per line: «A1 Money for Nothing». */
  tracklist?: string;
  /** open.spotify.com link to the album. */
  spotify_url?: string;
  /** A «Жереб» mood the record belongs to. */
  mood?: string;
};

/** Moods a single record can carry («Чистий жереб» is the absence of a mood, so it is not here). */
export const vinylMoods: string[] = zhereb.moods.items.map((m) => m.name).filter((n) => n !== "Чистий жереб");

/** The official Spotify player for an album, playlist or track link, or null for anything else. */
export function spotifyEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.hostname !== "open.spotify.com") return null;
  // /album/ID, /intl-uk/album/ID, /embed/album/ID
  const m = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(album|playlist|track)\/([A-Za-z0-9]{10,40})\/?$/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator` : null;
}

/** «Паспорт видання» rows, only the filled ones. */
export function passportRows(v: VinylInfo | null | undefined): { name: string; value: string }[] {
  if (!v) return [];
  const press = [v.press_year, v.press_country].filter(Boolean).join(", ");
  const rows: [string, string | number | undefined][] = [
    ["Оригінал", v.original_year],
    ["Цей прес", press],
    ["Лейбл", v.label],
    ["Каталожний №", v.catalog_no],
    ["Вага", v.weight],
    ["Колір вінілу", v.color],
    ["Стан", v.condition],
  ];
  return rows.filter(([, value]) => value !== undefined && value !== "").map(([name, value]) => ({ name, value: String(value) }));
}

/** Tracklist lines without empty ones. */
export const tracklistLines = (text: string | null | undefined) =>
  (text ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

const textFields: { key: keyof VinylInfo; label: string; max: number }[] = [
  { key: "press_country", label: "Країна пресу", max: 120 },
  { key: "label", label: "Лейбл", max: 120 },
  { key: "catalog_no", label: "Каталожний №", max: 120 },
  { key: "weight", label: "Вага", max: 40 },
  { key: "color", label: "Колір вінілу", max: 120 },
  { key: "condition", label: "Стан", max: 120 },
  { key: "for_whom", label: "Кому підійде", max: 600 },
  { key: "tracklist", label: "Треклист", max: 3000 },
];

/**
 * Admin form → the `vinyl` column. Takes the raw form strings, returns the cleaned object
 * (null when everything is empty) or an error in Ukrainian.
 */
export function parseVinylInfo(get: (name: string) => string): { value: VinylInfo | null } | { error: string } {
  const out: VinylInfo = {};
  const thisYear = new Date().getFullYear() + 1;
  for (const key of ["original_year", "press_year"] as const) {
    const raw = get(key);
    if (!raw) continue;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 1900 || n > thisYear) {
      return { error: `${key === "original_year" ? "Рік оригіналу" : "Рік пресу"}: чотири цифри, від 1900 до ${thisYear}.` };
    }
    out[key] = n;
  }
  for (const { key, label, max } of textFields) {
    const raw = get(key);
    if (!raw) continue;
    if (raw.length > max) return { error: `«${label}»: до ${max} символів.` };
    (out as Record<string, string>)[key] = raw;
  }
  const spotify = get("spotify_url");
  if (spotify) {
    if (!spotifyEmbedUrl(spotify)) return { error: "Посилання Spotify: скопіюйте посилання на альбом з open.spotify.com." };
    out.spotify_url = spotify;
  }
  const mood = get("mood");
  if (mood) {
    if (!vinylMoods.includes(mood)) return { error: "Оберіть настрій зі списку." };
    out.mood = mood;
  }
  return { value: Object.keys(out).length ? out : null };
}
