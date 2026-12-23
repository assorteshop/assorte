"use client";

import { useId, useState } from "react";
import { CalendarClock } from "lucide-react";
import { INSTALLMENT_LOGO, INSTALLMENT_NAME, PARTS_NAME } from "@/lib/payments";

// «Частинами» in the product window: one chip like the others. Pointing at it (or a tap on phones)
// shows which banks: ПриватБанк's instalments (when on) and monobank «Покупка частинами».
export function PartsChip({ className, installment }: { className: string; installment: boolean }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={`${className} hover:border-graphite`}
      >
        <CalendarClock size={16} strokeWidth={1.5} className="text-red" aria-hidden />
        Частинами
      </button>
      <div
        id={id}
        role="note"
        hidden={!open}
        className="absolute bottom-full left-0 z-10 mb-2 w-[290px] rounded-[16px] border border-line bg-white p-3.5 text-[13px] shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
      >
        <ul className="space-y-2">
          {installment && (
            <li className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element -- a tiny SVG, nothing to optimise */}
              <img src={INSTALLMENT_LOGO} alt="" width={22} height={22} className="size-[22px] shrink-0" />
              {INSTALLMENT_NAME}
            </li>
          )}
          <li className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- a tiny image, nothing to optimise */}
            <img src="/payments/pokupka-chastynamy.png" alt="" width={22} height={22} className="size-[22px] shrink-0" />
            <span>
              {PARTS_NAME} <span className="text-muted">(без переплат і комісій)</span>
            </span>
          </li>
        </ul>
      </div>
    </li>
  );
}
