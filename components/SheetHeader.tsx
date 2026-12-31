import Image from "next/image";
import type { Dictionary } from "@/lib/dictionary";

/** The emblem and names at the top of a printed page. */
export function SheetHeader({ d }: { d: Dictionary }) {
  return (
    <header className="flex items-center gap-3 border-b-2 border-gold pb-4">
      <Image src="/csc-emblem.png" alt="" width={210} height={210} loading="eager" className="size-16 shrink-0" />
      <div className="leading-snug">
        <p className="font-bold">{d.org}</p>
        <p className="text-sm font-semibold text-gold-dark">{d.sector}</p>
        <p className="text-sm text-muted">{d.country}</p>
      </div>
    </header>
  );
}
