import { DetailList } from "@/components/DetailList";
import { SheetHeader } from "@/components/SheetHeader";
import type { ProgramRequest } from "@/lib/admin-store";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { programDetails } from "@/lib/program-details";
import type { Program } from "@/lib/programs";
import { ParticipantTable } from "./ParticipantTable";

type Props = { program: Program; people: ProgramRequest[]; lang: Lang; d: Dictionary; t: AdminTexts };

/** The program and those chosen for it. It is the only part of the screen that prints. */
export function ParticipantSheet({ program, people, lang, d, t }: Props) {
  return (
    <article className="roster-sheet space-y-6 border border-line bg-white p-5 shadow-sm sm:p-8 print:space-y-4">
      <SheetHeader d={d} />
      <div>
        <p className="font-semibold text-gold-dark">{t.participantList}</p>
        <h2 className="text-2xl font-bold">{program.title[lang]}</h2>
        <p className="text-muted">{d.season}</p>
      </div>
      <DetailList items={programDetails(program, lang, d, t)} />
      {people.length > 0 ? (
        <ParticipantTable people={people} title={`${t.participants} (${people.length})`} lang={lang} d={d} />
      ) : (
        <p className="rounded-lg bg-mist p-5">{t.noParticipants}</p>
      )}
    </article>
  );
}
