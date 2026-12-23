"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

// «Детальніше» in the product window: the description and specifications open in place.
export function QuickDetails({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-6 border-t border-line pt-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full border border-graphite px-6 py-3 text-[15px] font-medium transition-colors hover:bg-graphite hover:text-white"
      >
        {open ? "Згорнути" : "Детальніше"}
        <ChevronDown size={16} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div id={id} hidden={!open} className="mt-6">
        {children}
      </div>
    </div>
  );
}
