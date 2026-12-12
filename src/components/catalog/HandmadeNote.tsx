import { Scissors } from "lucide-react";
import { HANDMADE_NOTE } from "@/lib/handmade";

// The label on «Майстерня» products: handmade, made in 5–10 days.
export function HandmadeNote({ className = "" }: { className?: string }) {
  return (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-[13px] text-graphite ${className}`}
    >
      <Scissors className="size-3.5 text-red" aria-hidden />
      {HANDMADE_NOTE}
    </p>
  );
}
