import { Suspense } from "react";
import { Footer } from "@/components/home/Footer";
import { Header } from "@/components/home/Header";
import { Hero } from "@/components/home/Hero";
import { SensesHero } from "@/components/home/senses/SensesHero";
import { NewYearMood } from "@/components/newyear/NewYearMood";
import { OrganizationJsonLd } from "@/components/home/OrganizationJsonLd";
import { PopularProducts } from "@/components/home/PopularProducts";
import { PromoBanners } from "@/components/home/PromoBanners";
import { TrustBar } from "@/components/home/TrustBar";
import { VinylPromo } from "@/components/home/VinylPromo";
import { zhereb } from "@/content/zhereb";
import { HOME_HERO, type HomeHero } from "@/lib/home-hero";
import { shownHeroSlides } from "@/lib/hero-slides";
import { getZherebVariants } from "@/lib/products";
import { isZherebOn } from "@/lib/zhereb";
import { getTeplaProducts, isTeplaOn } from "@/lib/tepla";

export default async function Home() {
  // «Жереб» appears on the home page (slide and block) only while it is on sale; otherwise /zhereb is a 404.
  const zherebOn = isZherebOn(
    zhereb.tiers.items.map((t) => t.id),
    zhereb.moods.items.map((m) => m.name),
    await getZherebVariants(),
  );
  // «Тепла п'ятниця» has a slide while one of its air conditioners has a sale price.
  const teplaOn = isTeplaOn(await getTeplaProducts());

  return (
    <>
      <Header overlay />
      <main>
        {(HOME_HERO as HomeHero) === "senses" ? <SensesHero /> : <Hero slides={shownHeroSlides(zherebOn, teplaOn)} />}
        <TrustBar />
        <Suspense fallback={<div className="mx-auto h-[520px] max-w-[1280px]" aria-hidden />}>
          <PopularProducts />
        </Suspense>
        <VinylPromo zherebOn={zherebOn} />
        <PromoBanners />
        <Suspense fallback={null}>
          <OrganizationJsonLd />
        </Suspense>
      </main>
      <Footer />
      <NewYearMood />
    </>
  );
}
