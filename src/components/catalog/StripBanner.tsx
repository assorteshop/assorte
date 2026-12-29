import Image from "next/image";
import Link from "next/link";
import type { CategorySlug } from "@/lib/categories";
import { bannerUrl } from "@/lib/section-banners";
import { getSectionBanners } from "@/lib/section-banners-server";

/** A thin line (about 1 cm) above the whole page. No text and no picture = no line. */
export async function SectionStrip({ category }: { category: CategorySlug }) {
  const { text, href, picture } = (await getSectionBanners(category)).strip;
  return <StripBanner text={text} href={href} picture={picture && bannerUrl(picture)} />;
}

export function StripBanner({ text, href, picture }: { text: string; href: string; picture?: string }) {
  if (picture) {
    // 2560×76, whole on computers; on narrow screens the height stays 38 px and the middle is seen.
    const image = <Image src={picture} alt={text || "Реклама"} fill loading="eager" sizes="(min-width: 1280px) 100vw, 1280px" className="object-cover" />;
    const box = "relative block aspect-[2560/76] min-h-[38px] w-full overflow-hidden";
    return href ? <Link href={href} className={box}>{image}</Link> : <div className={box}>{image}</div>;
  }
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
