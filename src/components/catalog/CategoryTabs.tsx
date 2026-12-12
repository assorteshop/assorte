import { shownCategories, type CategorySlug } from "@/lib/categories";
import { SectionPill } from "./SectionPill";

export function CategoryTabs({ active }: { active?: CategorySlug }) {
  return (
    <nav aria-label="Категорії" className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0">
      <ul className="flex gap-2 pb-2 pt-0.5">
        <li>
          <SectionPill href="/catalog" active={!active} className="text-[13px]">
            Усі товари
          </SectionPill>
        </li>
        {shownCategories.map((c) => (
          <li key={c.slug}>
            <SectionPill href={`/catalog/${c.slug}`} active={active === c.slug} caption={c.caption} className="text-[13px]">
              {c.name}
            </SectionPill>
          </li>
        ))}
      </ul>
    </nav>
  );
}
