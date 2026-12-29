import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import type { FoundProgram } from "@/lib/programs";

type Props = { found: FoundProgram; /** Its place, when there is more than one */ number?: number; lang: Lang; children?: React.ReactNode };

/** One requested program in a row, with room for an action at the end. */
export function ProgramCard({ found: { category, program }, number, lang, children }: Props) {
  return (
    <div
      className="flex items-center gap-3 rounded-lg border border-line border-s-4 bg-white p-4"
      style={{ borderInlineStartColor: category.color }}
    >
      {number && (
        <span aria-hidden="true" className="text-xl font-bold" style={{ color: category.color }}>{number}</span>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-bold">{program.title[lang]}</p>
        <p className="text-sm text-muted">
          {category.title[lang]} | {formatDate(program.start, lang)} | {formatDays(program.days, lang)}
        </p>
      </div>
      {children}
    </div>
  );
}
