import type { CategorySlug } from "@/lib/categories";

export type SenseId = "sound" | "aroma" | "time" | "touch";

export type Sense = {
  id: SenseId;
  /** Section of the catalogue the button leads to. */
  category: CategorySlug;
  word: string;
  go: string;
  close: string;
};

// Words of the first screen «Чотири відчуття».
export const sensesHero = {
  title: ["Більше, ніж", "просто речі"],
  hint: "Торкніться речі, яка вас кличе",
  morning: "ранок",
  evening: "вечір",
  hourLabel: "Час доби",
  alt: "Вечірня джазова кав'ярня: програвач, флакон парфумів, годинник і шкіряний портфель на горіховій стійці",
};

export const senses: Sense[] = [
  { id: "sound", category: "sound", word: "Звук", go: "До вінілу та музики", close: "тиша" },
  { id: "aroma", category: "aroma", word: "Аромат", go: "До парфумів", close: "закрити" },
  { id: "time", category: "watches", word: "Час", go: "До годинників", close: "закрити" },
  { id: "touch", category: "touch", word: "Дотик", go: "До речей зі шкіри", close: "закрити" },
];
