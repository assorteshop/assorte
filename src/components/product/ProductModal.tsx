"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// The product window over a list (catalogue, home, search…). It is a route of its own
// (app/@modal/(.)products/[slug]), so the address shows the product, «Назад» closes it
// and a refresh opens the full product page.
// Computer: a centred window. Phone: a sheet from the bottom, almost the full height.
export function ProductModal({ children, title }: { children: React.ReactNode; title: string }) {
  const router = useRouter();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const close = () => router.back();

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.back();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      before?.focus?.({ preventScroll: true });
    };
  }, [router]);

  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden onClick={close} className="absolute inset-0 bg-graphite/45 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="absolute inset-x-0 bottom-0 top-[5vh] overflow-y-auto overscroll-contain rounded-t-[28px] bg-ivory shadow-[0_-10px_40px_rgba(0,0,0,0.18)] md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:max-h-[90vh] md:w-[min(1040px,calc(100vw-64px))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[32px]"
      >
        <div className="sticky top-0 z-10 flex justify-end p-3 md:p-4">
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            aria-label="Закрити"
            className="grid size-11 place-items-center rounded-full bg-white text-graphite shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-colors hover:bg-graphite hover:text-white"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="-mt-[68px] md:-mt-[76px]">{children}</div>
      </div>
    </div>
  );
}
