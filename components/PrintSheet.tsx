import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import type { Program } from "@/lib/programs";
import type { Decision } from "@/lib/request-store";
import { DetailList } from "./DetailList";
import { RequestedProgram } from "./RequestedProgram";
import { SheetHeader } from "./SheetHeader";
import { SignatureBox } from "./SignatureBox";

type Props = { program: Program; decision?: Decision; details: [string, string][]; lang: Lang; d: Dictionary };

/** The nomination form as one A4 page. It is the only part of the screen that prints. */
export function PrintSheet({ program, decision, details, lang, d }: Props) {
  return (
    <article className="print-sheet space-y-6 border border-line bg-white p-5 shadow-sm sm:p-8 print:space-y-5">
      <SheetHeader d={d} />
      <div>
        <h2 className="text-2xl font-bold">{d.formTitle}</h2>
        <p className="text-muted">{d.season}</p>
      </div>
      <DetailList items={details} />
      <section>
        <h3 className="mb-2 text-lg font-bold">{d.requestedProgram}</h3>
        <RequestedProgram program={program} decision={decision} lang={lang} d={d} />
      </section>
      <SignatureBox d={d} />
    </article>
  );
}
