import type { Dictionary } from "@/lib/dictionary";
import { formatHijri } from "@/lib/hijri";
import { getHijri } from "@/lib/hijri-date";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import { categoryOf, type Program } from "@/lib/programs";
import type { Decision } from "@/lib/request-store";

type Props = { program: Program; decision?: Decision; lang: Lang; d: Dictionary };

/** The requested program, with the manager's decision once there is one. */
export async function RequestedProgram({ program, decision, lang, d }: Props) {
  const hijri = await getHijri(program.start);

  return (
    <div className="grid gap-x-3 gap-y-1 border-y-2 border-gold py-3 sm:grid-cols-[1fr_10rem_7rem] print:grid-cols-[1fr_10rem_7rem]">
      <div>
        <p className="font-bold">{program.title[lang]}</p>
        <p className="text-sm text-muted">{categoryOf(program).title[lang]}</p>
      </div>
      <p className="text-sm">
        {formatDate(program.start, lang)} ({formatDays(program.days, lang)} | {d.periods[program.period]})
        <span className="block text-muted">{formatHijri(hijri, lang)}</span>
      </p>
      {decision && (
        <p className={`font-bold ${decision === "approved" ? "text-[#24543a]" : "text-danger"}`}>
          {decision === "approved" ? d.approved : d.notApproved}
        </p>
      )}
    </div>
  );
}
