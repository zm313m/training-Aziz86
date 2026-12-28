import type { Dictionary } from "@/lib/dictionary";
import { formatHijri } from "@/lib/hijri";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import { getHijri } from "@/lib/prayer-times";
import { findPrograms, programKey } from "@/lib/programs";

type Props = { programs: string[]; approved?: string[]; lang: Lang; d: Dictionary };

/** The requested programs, each with the manager's decision once there is one. */
export async function RequestedPrograms({ programs, approved, lang, d }: Props) {
  const rows = await Promise.all(
    findPrograms(programs).map(async (found) => ({ ...found, key: programKey(found), hijri: await getHijri(found.program.start) })),
  );

  return (
    <ol className="border-t-2 border-gold">
      {rows.map(({ key, category, program, hijri }, i) => (
        <li
          key={key}
          className="grid grid-cols-[1.5rem_1fr] gap-x-3 border-b border-line py-3 sm:grid-cols-[1.5rem_1fr_10rem_7rem] print:grid-cols-[1.5rem_1fr_10rem_7rem]"
        >
          <span className="font-bold">{i + 1}</span>
          <div>
            <p className="font-bold">{program.title[lang]}</p>
            <p className="text-sm text-muted">{category.title[lang]}</p>
          </div>
          <p className="col-start-2 text-sm sm:col-start-auto print:col-start-auto">
            {formatDate(program.start, lang)} ({formatDays(program.days, lang)})
            <span className="block text-muted">{formatHijri(hijri, lang)}</span>
          </p>
          {approved && (
            <p className={`col-start-2 font-bold sm:col-start-auto print:col-start-auto ${approved.includes(key) ? "text-[#24543a]" : "text-danger"}`}>
              {approved.includes(key) ? d.approved : d.notApproved}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
