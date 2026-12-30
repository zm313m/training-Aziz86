import type { Dictionary } from "@/lib/dictionary";
import { formatDate, formatDays, type Lang } from "@/lib/i18n";
import type { ProgramSummary } from "@/lib/programs";

type Props = {
  program: ProgramSummary;
  chosen: boolean;
  onChoose: () => void;
  lang: Lang;
  d: Dictionary;
};

/** A program as a card that is chosen by pressing it. */
export function ProgramOption({ program, chosen, onChoose, lang, d }: Props) {
  return (
    <div
      className={`flex h-full flex-col rounded-lg border-2 transition-colors ${
        chosen ? "border-gold-dark bg-[#fbf6ee]" : "border-line bg-white hover:border-gold"
      }`}
    >
      <label className="flex flex-1 cursor-pointer gap-4 p-4 sm:p-5">
        <input type="radio" name="program-choice" checked={chosen} onChange={onChoose} className="peer sr-only" />
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-charcoal ${
            chosen ? "border-gold-dark bg-gold-dark text-white" : "border-[#7d8484]"
          }`}
        >
          {chosen && <CheckIcon className="size-5" />}
        </span>
        <span className="min-w-0">
          <span className="block text-lg leading-snug font-bold">{program.title[lang]}</span>
          <span className="mt-1 block text-sm text-muted">
            {formatDate(program.start, lang)} <span aria-hidden="true">|</span> {formatDays(program.days, lang)}{" "}
            <span aria-hidden="true">|</span> {d.periods[program.period]}
          </span>
        </span>
      </label>
    </div>
  );
}

export function CheckIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className}>
      <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
