import Image from "next/image";
import type { Dictionary } from "@/lib/dictionary";
import { DetailList } from "./DetailList";
import { SignatureBox } from "./SignatureBox";

type Props = { categoryTitle: string; programTitle: string; details: [string, string][]; d: Dictionary };

/** The nomination form as one A4 page. It is the only part of the screen that prints. */
export function PrintSheet({ categoryTitle, programTitle, details, d }: Props) {
  return (
    <article className="print-sheet space-y-6 border border-line bg-white p-5 shadow-sm sm:p-8">
      <header className="flex items-center gap-3 border-b-2 border-gold pb-4">
        <Image src="/csc-emblem.png" alt="" width={210} height={210} loading="eager" className="size-16 shrink-0" />
        <div className="leading-snug">
          <p className="font-bold">{d.org}</p>
          <p className="text-sm font-semibold text-gold-dark">{d.sector}</p>
          <p className="text-sm text-muted">{d.country}</p>
        </div>
      </header>
      <div>
        <h2 className="text-2xl font-bold">{d.formTitle}</h2>
        <p className="text-muted">{d.season}</p>
        <p className="mt-3 text-lg font-bold">{programTitle}</p>
        <p className="text-sm text-muted">{categoryTitle}</p>
      </div>
      <DetailList items={details} />
      <SignatureBox d={d} />
    </article>
  );
}
