import Link from "next/link";
import type { CategorySlug } from "@/lib/categories";
import { getSectionBanners } from "@/lib/section-banners-server";

/** A thin line (about 1 cm) above the whole page. No text = no line. */
export async function SectionStrip({ category }: { category: CategorySlug }) {
  return <StripBanner {...(await getSectionBanners(category)).strip} />;
}

export function StripBanner({ text, href }: { text: string; href: string }) {
  if (!text) return null;
  const box = "flex min-h-[38px] items-center justify-center bg-red px-5 py-1.5 text-center text-[13px] font-medium leading-tight tracking-[0.02em] text-white md:text-[14px]";
  if (!href) return <p className={box}>{text}</p>;
  return (
    <Link href={href} className={`${box} group/strip`}>
      <span className="group-hover/strip:underline group-hover/strip:underline-offset-4">
        {text} <span aria-hidden>→</span>
      </span>
    </Link>
  );
}
