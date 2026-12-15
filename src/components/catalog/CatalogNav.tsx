import Link from "next/link";
import { ActivePillIntoView } from "./ActivePillIntoView";
import { SectionPill } from "./SectionPill";
import { shownCategories, shownGroupsOf, groupHref, hasSubsections, subsectionLabels, type Audience, type CategorySlug } from "@/lib/categories";

type Props = { active?: CategorySlug; audience?: Audience };

const audienceHref = (category: CategorySlug, a?: Audience) => `/catalog/${category}${a ? `/${a}` : ""}`;

/** Computer: a vertical column of section pills on the left; the open category shows its «Для кого» under it. */
export function CatalogSideNav({ active, audience }: Props) {
  return (
    <nav aria-label="Категорії" className="sticky top-24">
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
              {open && hasSubsections(c.slug) && (
                <ul className="mb-2 ml-4 mt-2 border-l border-line pl-4">
                  {shownGroupsOf(c.slug).map((a) => (
                    <li key={a.slug}>
                      <Link
                        href={groupHref(c.slug, a)}
                        aria-current={audience === a.slug ? "page" : undefined}
                        className={`block py-1.5 text-[15px] transition-colors ${
                          audience === a.slug ? "text-red" : "text-muted hover:text-graphite"
                        }`}
                      >
                        {a.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Phone: the categories as a row of pills you swipe; for «Час» / «Дотик» a second row with their sub-sections. */
export function CatalogPills({ active, audience }: Props) {
  const row = "-mx-5 overflow-x-auto px-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

  return (
    <div className="space-y-3 md:hidden">
      <ActivePillIntoView label="Категорії" className={`${row} relative`}>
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
        <nav aria-label={subsectionLabels(active).group} className={row}>
          <ul className="flex gap-5 border-b border-line">
            {[{ slug: undefined, name: "Усі" }, ...shownGroupsOf(active)].map((a) => {
              const on = audience === a.slug;
              return (
                <li key={a.name}>
                  <Link
                    href={"href" in a && a.href ? a.href : audienceHref(active, a.slug)}
                    aria-current={on ? "page" : undefined}
                    className={`-mb-px block border-b-2 pb-2.5 text-[15px] ${on ? "border-red text-graphite" : "border-transparent text-muted"}`}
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
