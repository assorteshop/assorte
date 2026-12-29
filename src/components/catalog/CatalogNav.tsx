import Link from "next/link";
import { ActivePillIntoView } from "./ActivePillIntoView";
import { SectionPill } from "./SectionPill";
import { shownCategories, shownGroupsOf, hasSubsections, subsectionLabels, type Audience, type CategorySlug } from "@/lib/categories";

type Props = { active?: CategorySlug; audience?: Audience };

const audienceHref = (category: CategorySlug, a?: Audience) => `/catalog/${category}${a ? `/${a}` : ""}`;

/** Computer: a vertical column of section pills on the left. Sub-sections are tabs above the products (CatalogPills). */
export function CatalogSideNav({ active, audience }: Props) {
  return (
    <nav aria-label="Категорії">
      <ul className="space-y-2.5">
        <li>
          <SectionPill href="/catalog" active={!active} className="text-[15px]">
            Усі товари
          </SectionPill>
        </li>
        {shownCategories.map((c) => {
          const open = active === c.slug;
          return (
            <li key={c.slug}>
              <SectionPill href={`/catalog/${c.slug}`} active={open && !audience} caption={c.caption} className="text-[15px]">
                {c.name}
              </SectionPill>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phone: the categories as a row of pills you swipe. Phone and computer: the open category's sub-sections as tabs
 *  right above the products (24.12.2026: on computers they used to sit in the left column, far from the shelves). */
export function CatalogPills({ active, audience }: Props) {
  const row = "-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
  // A section with one sub-section («Дотик → Майстерня») shows just it: «Усі» would be the same shelf.
  const groups = shownGroupsOf(active);
  const only = groups.length === 1 ? groups[0] : undefined;

  return (
    <div className="space-y-3">
      <ActivePillIntoView label="Категорії" className={`${row} relative md:hidden`}>
        {/* py/pb: room for the pills' 3D shadow inside the scrolling row */}
        <ul className="flex gap-2 pb-2 pt-0.5">
          <li>
            <SectionPill href="/catalog" active={!active} className="text-[14px]">
              Усі товари
            </SectionPill>
          </li>
          {shownCategories.map((c) => (
            <li key={c.slug}>
              <SectionPill href={`/catalog/${c.slug}`} active={active === c.slug} caption={c.caption} className="text-[14px]">
                {c.name}
              </SectionPill>
            </li>
          ))}
        </ul>
      </ActivePillIntoView>
      {active && hasSubsections(active) && (
        <nav aria-label={subsectionLabels(active).group} className={`${row} md:mx-0 md:px-0`}>
          <ul className="flex gap-5 border-b border-line md:gap-8">
            {(only ? [only] : [{ slug: undefined, name: "Усі" }, ...shownGroupsOf(active)]).map((a) => {
              const on = Boolean(only) || audience === a.slug;
              return (
                <li key={a.name}>
                  <Link
                    href={"href" in a && a.href ? a.href : audienceHref(active, a.slug)}
                    aria-current={on ? "page" : undefined}
                    className={`-mb-px block whitespace-nowrap border-b-2 pb-2.5 text-[15px] transition-colors md:text-[17px] ${on ? "border-red text-graphite" : "border-transparent text-muted hover:text-graphite"}`}
                  >
                    {a.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
