import Image from "next/image";
import Link from "next/link";
import type { CategorySlug } from "@/lib/categories";
import { bannerUrl } from "@/lib/section-banners";
import { getSectionBanners } from "@/lib/section-banners-server";

/** A thin line (about 1 cm) above the whole page. No text and no picture = no line. */
export async function SectionStrip({ category }: { category: CategorySlug }) {
  const { text, href, picture, phone } = (await getSectionBanners(category)).strip;
  return <StripBanner text={text} href={href} picture={picture && bannerUrl(picture)} phone={phone && bannerUrl(phone)} />;
}

export function StripBanner({ text, href, picture, phone }: { text: string; href: string; picture?: string; phone?: string }) {
  if (picture || phone) {
    const alt = text || "Реклама";
    const box = "relative block min-h-[38px] w-full overflow-hidden";
    // Two versions: 1500×152 on phones, 2560×76 on wider screens; the hidden one is not downloaded (lazy).
    // A single photo serves both, keeping the height of its place and showing the middle.
    const inside =
      picture && phone ? (
        <>
          <span className="relative block aspect-[1500/152] sm:hidden">
            <Image src={phone} alt={alt} fill sizes="100vw" className="object-cover" />
          </span>
          <span className="relative hidden aspect-[2560/76] min-h-[38px] sm:block">
            <Image src={picture} alt={alt} fill sizes="(min-width: 1280px) 100vw, 1280px" className="object-cover" />
          </span>
        </>
      ) : (
        <span className="relative block aspect-[2560/76] min-h-[38px] w-full">
          <Image src={(picture || phone)!} alt={alt} fill loading="eager" sizes="(min-width: 1280px) 100vw, 1280px" className="object-cover" />
        </span>
      );
    return href ? <Link href={href} className={box}>{inside}</Link> : <div className={box}>{inside}</div>;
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
