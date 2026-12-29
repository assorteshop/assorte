"use client";

import Link from "next/link";
import { useState } from "react";
import { decades, linksOf, shownTypesOf, subsectionLabels, type Decade, type Subtype } from "@/lib/categories";
import type { ProductCardData } from "@/lib/products";
import { watchShelf, watchShelves } from "@/lib/watch-brands";
import { ShowcaseCard } from "./ShowcaseCard";
import { SIDE_GRID } from "./side-grid";

// The product grid of a catalogue page. For a section with sub-sections a row of switches above it
// («Усі · Наручні · Смарт · Аксесуари», «Усі · Чоловічі сумки · …») filters the products on the spot.
export function CatalogGrid({
  products,
  category,
  group,
  withTypes = false,
  zherebOn = false,
  banner,
  aside,
}: {
  products: ProductCardData[];
  category?: string;
  group?: string;
  withTypes?: boolean;
  /** «Жереб →» only while /zhereb is on sale, otherwise it would lead to a 404. */
  zherebOn?: boolean;
  /** Advertising between the switches and the products. */
  banner?: React.ReactNode;
  /** The section menu, starting level with the banner under full-width switches (the founder's sketch 29.12.2026). */
  aside?: React.ReactNode;
}) {
  // Only the kinds that have products on this page, so a switch never leads to an empty grid
  // (e.g. a women's-only brand on «Для чоловіків»).
  const subtypes = shownTypesOf(category, group).filter((t) => products.some((p) => p.subtype === t.slug));
  const links = linksOf(category, group).filter((l) => zherebOn || l.href !== "/zhereb");
  const [type, setType] = useState<Subtype | null>(null);
  const [picked, setDecade] = useState<Decade | null>(null);
  const [pickedBrand, setBrand] = useState<string | null>(null);
  const ofType = type ? products.filter((p) => p.subtype === type) : products;
  // Only the decades that have records on this shelf, so a switch never leads to an empty shelf.
  const eras = decades.filter((d) => ofType.some((p) => p.decade === d.slug));
  const decade = eras.some((d) => d.slug === picked) ? picked : null;
  // «Час»: brands read from the names (src/lib/watch-brands.ts), only those with watches on this shelf.
  const shelves = new Map(ofType.map((p) => [p.id, watchShelf({ name: p.name, category: category ?? null, subtype: p.subtype ?? null })]));
  const brands = watchShelves.filter((b) => b.slug !== "accessories" && [...shelves.values()].includes(b.slug));
  const brand = brands.some((b) => b.slug === pickedBrand) ? pickedBrand : null;
  const shown = ofType.filter((p) => (!decade || p.decade === decade) && (!brand || shelves.get(p.id) === brand));

  const chip = (on: boolean) =>
    `whitespace-nowrap rounded-full border px-5 py-2.5 text-[14px] transition-colors ${aside ? "max-md:px-3.5 max-md:py-2 max-md:text-[13px]" : ""} ${
      on ? "border-graphite bg-graphite text-white" : "border-line bg-white hover:border-graphite"
    }`;

  const era = (on: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-1.5 text-[13px] transition-colors ${
      on ? "border-graphite bg-graphite text-white" : "border-line bg-white hover:border-graphite"
    }`;

  const shelf = (
    <>
      {banner}
      {shown.length === 0 ? (
        <p className="py-16 text-muted">Тут скоро з’являться товари.</p>
      ) : (
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p, i) => (
            <ShowcaseCard key={p.id} product={p} priority={i < 3} />
          ))}
        </div>
      )}
    </>
  );

  return (
    <>
      {withTypes && subtypes.length > 0 && (
        <div className={aside ? "mb-8" : "-mx-5 mb-8 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"}>
          <ul className={`flex gap-2 ${aside ? "flex-wrap" : ""}`} aria-label={subsectionLabels(category).type}>
            <li>
              <button type="button" onClick={() => setType(null)} aria-pressed={type === null} className={chip(type === null)}>
                Усі
              </button>
            </li>
            {subtypes.map((t) => (
              <li key={t.slug}>
                <button type="button" onClick={() => setType(t.slug)} aria-pressed={type === t.slug} className={chip(type === t.slug)}>
                  {t.name}
                </button>
              </li>
            ))}
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`inline-block ${chip(false)}`}>
                  {l.name} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {eras.length > 0 && (
        <div className={aside ? "-mt-4 mb-8" : "-mx-5 -mt-4 mb-8 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"}>
          <ul className={`flex items-center gap-2 ${aside ? "flex-wrap" : ""}`} aria-label="Епоха">
            <li className="pr-1 text-[13px] text-muted">Епоха</li>
            <li>
              <button type="button" onClick={() => setDecade(null)} aria-pressed={decade === null} className={era(decade === null)}>
                Усі
              </button>
            </li>
            {eras.map((d) => (
              <li key={d.slug}>
                <button type="button" onClick={() => setDecade(d.slug)} aria-pressed={decade === d.slug} className={era(decade === d.slug)}>
                  {d.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {brands.length > 0 && (
        <div className={aside ? "-mt-4 mb-8" : "-mx-5 -mt-4 mb-8 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden"}>
          <ul className={`flex items-center gap-2 ${aside ? "flex-wrap" : "md:flex-wrap"}`} aria-label="Бренд">
            <li className="pr-1 text-[13px] text-muted">Бренд</li>
            {[{ slug: null, name: "Усі" }, ...brands].map((b) => (
              <li key={b.name}>
                <button type="button" onClick={() => setBrand(b.slug)} aria-pressed={brand === b.slug} className={era(brand === b.slug)}>
                  {b.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {aside ? (
        <div className={SIDE_GRID}>
          <aside className="hidden md:block">{aside}</aside>
          <div>{shelf}</div>
        </div>
      ) : (
        shelf
      )}
    </>
  );
}
