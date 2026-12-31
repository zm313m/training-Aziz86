import { DetailList } from "@/components/DetailList";
import { SheetHeader } from "@/components/SheetHeader";
import type { ProgramRequest } from "@/lib/admin-store";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { programDetails } from "@/lib/program-details";
import type { Program } from "@/lib/programs";
import { AttendanceTable } from "./AttendanceTable";

type Props = { program: Program; people: ProgramRequest[]; lang: Lang; d: Dictionary; t: AdminTexts };

/** The paper that participants sign each day. It is the only part of the screen that prints. */
export function AttendanceSheet({ program, people, lang, d, t }: Props) {
  return (
    <article className="roster-sheet space-y-6 border border-line bg-white p-5 shadow-sm sm:p-8 print:space-y-3">
      <SheetHeader d={d} />
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <p className="font-semibold text-gold-dark">{t.attendanceSheet} | {t.participants}: {people.length}</p>
          <h2 className="text-2xl font-bold">{program.title[lang]}</h2>
        </div>
        <p className="flex items-end gap-2 font-semibold">
          {t.attendanceDay}: <span className="inline-block w-44 border-b border-dotted border-ink" />
        </p>
      </div>
      <DetailList items={programDetails(program, lang, d, t)} />
      <AttendanceTable people={people} d={d} t={t} />
    </article>
  );
}
