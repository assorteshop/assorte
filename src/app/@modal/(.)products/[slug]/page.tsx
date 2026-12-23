import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductModal } from "@/components/product/ProductModal";
import { QuickView } from "@/components/product/QuickView";
import { getProductBySlug } from "@/lib/products";

// The browser tab shows the product name while its window is open.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  return { title: product ? `${product.name} — ASSORTE` : "Товар — ASSORTE" };
}

// A product opened from a list (soft navigation to /products/<slug>) shows in a window over the list.
// Opening the address directly or refreshing shows the full page app/products/[slug] instead.
async function Load({ params }: { params: Promise<{ slug: string }> }) {
  return <QuickView slug={(await params).slug} />;
}

export default function ProductWindow({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense
      fallback={
        <ProductModal title="Товар">
          <div className="grid gap-8 p-5 pt-20 md:grid-cols-2 md:p-8" aria-hidden>
            <div className="aspect-square animate-pulse rounded-[24px] bg-[#ebe4dc]" />
            <div className="space-y-4 md:pt-10">
              <div className="h-8 w-3/4 animate-pulse rounded-full bg-[#ebe4dc]" />
              <div className="h-5 w-1/2 animate-pulse rounded-full bg-[#ebe4dc]" />
              <div className="h-12 w-2/3 animate-pulse rounded-full bg-[#ebe4dc]" />
            </div>
          </div>
        </ProductModal>
      }
    >
      <Load params={params} />
    </Suspense>
  );
}
