// «Дотик → Майстерня»: bags sewn by hand to order. Every product there shows how long it takes to make,
// so nobody expects delivery tomorrow. One fixed text for the whole sub-section (no extra field in the admin).
export const HANDMADE_NOTE = "Ручна робота · виготовлення 5–10 днів";

export const isHandmade = (p: { category?: string | null; audience?: string | null }) =>
  p.category === "touch" && p.audience === "workshop";
