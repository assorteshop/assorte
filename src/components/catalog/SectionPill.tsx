import Link from "next/link";
import { Heart } from "@/components/brand/Heart";

// A section (category) button: 3D oval with a small heart before the name. Styles: `.section-pill` in globals.css.
export function SectionPill({
  href,
  active,
  caption,
  className = "",
  children,
}: {
  caption?: string;
  href: string;
  active: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`section-pill ${className}`}>
      <Heart className="section-pill-heart h-[0.95em] w-auto shrink-0" />
      <span>{children}</span>
      {caption && <span className="section-pill-caption">{caption}</span>}
    </Link>
  );
}
