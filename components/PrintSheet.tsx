import Image from "next/image";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { DetailList } from "./DetailList";
import { RequestedPrograms } from "./RequestedPrograms";
import { SignatureBox } from "./SignatureBox";

type Props = { programs: string[]; approved?: string[]; details: [string, string][]; lang: Lang; d: Dictionary };

/** The nomination form as one A4 page. It is the only part of the screen that prints. */
export function PrintSheet({ programs, approved, details, lang, d }: Props) {
  return (
    <article className="print-sheet space-y-6 border border-line bg-white p-5 shadow-sm sm:p-8 print:space-y-5">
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
      </div>
      <DetailList items={details} />
      <section>
        <h3 className="mb-2 text-lg font-bold">{programs.length > 1 ? d.requestedPrograms : d.requestedProgram}</h3>
        <RequestedPrograms programs={programs} approved={approved} lang={lang} d={d} />
      </section>
      <SignatureBox d={d} />
    </article>
  );
}
