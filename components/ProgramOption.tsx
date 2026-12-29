import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import { programKey, type FoundProgram } from "@/lib/programs";

type Props = {
  found: FoundProgram;
  /** 1, 2 or 3 when chosen, 0 when not */
  order: number;
  disabled: boolean;
  onToggle: () => void;
  showDetails: boolean;
  lang: Lang;
  d: Dictionary;
};

/** A program as a card that is chosen by pressing it. */
export function ProgramOption({ found, order, disabled, onToggle, showDetails, lang, d }: Props) {
  const { category, program } = found;
  const chosen = order > 0;

  return (
    <div
      className={`flex h-full flex-col rounded-lg border-2 transition-colors ${
        chosen ? "border-gold-dark bg-[#fbf6ee]" : disabled ? "border-line bg-mist" : "border-line bg-white hover:border-gold"
      }`}
    >
      <label className={`flex flex-1 gap-4 p-4 sm:p-5 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}>
        <input type="checkbox" checked={chosen} disabled={disabled} onChange={onToggle} className="peer sr-only" />
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-charcoal ${
            chosen ? "border-gold-dark bg-gold-dark text-white" : disabled ? "border-line text-muted" : "border-[#7d8484] text-gold-dark"
          }`}
        >
          {chosen ? order : disabled ? "" : "+"}
        </span>
        <span className="min-w-0">
          <span className="block text-lg leading-snug font-bold">{program.title[lang]}</span>
          <span className="mt-1 block text-sm text-muted">
            {formatDate(program.start, lang)} <span aria-hidden="true">|</span> {formatDays(program.days, lang)}{" "}
            <span aria-hidden="true">|</span> {program.venue[lang]}
          </span>
        </span>
      </label>
      {showDetails && (
        <Link
          href={`/${lang}/${programKey({ category, program })}`}
          aria-label={`${d.details}: ${program.title[lang]}`}
          className="mx-4 inline-flex min-h-11 items-center border-t border-line text-sm font-semibold text-gold-dark underline-offset-4 hover:underline sm:mx-5"
        >
          {d.details}
        </Link>
      )}
    </div>
  );
}
