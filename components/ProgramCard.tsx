import { dictionaries } from "@/lib/dictionary";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import { categoryOf, type ProgramSummary } from "@/lib/programs";

type Props = { program: ProgramSummary; lang: Lang; /** Whether what follows goes on a line of its own on phones */ wraps?: boolean; children?: React.ReactNode };

/** One requested program in a row, with room for an action at the end. */
export function ProgramCard({ program, lang, wraps, children }: Props) {
  const category = categoryOf(program);
  return (
    <div
      className={`flex items-center gap-3 rounded-lg border border-line border-s-4 bg-white p-4 ${wraps ? "flex-wrap md:flex-nowrap" : ""}`}
      style={{ borderInlineStartColor: category.color }}
    >
      <div className={`min-w-0 flex-1 ${wraps ? "basis-full md:basis-0" : ""}`}>
        <p className="font-bold">{program.title[lang]}</p>
        <p className="text-sm text-muted">
          {category.title[lang]} | {formatDate(program.start, lang)} | {formatDays(program.days, lang)} |{" "}
          {dictionaries[lang].periods[program.period]}
        </p>
      </div>
      {children}
    </div>
  );
}
