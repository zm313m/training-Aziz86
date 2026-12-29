"use client";

import type { Dictionary } from "@/lib/dictionary";
import { formatDate, type Lang } from "@/lib/i18n";
import { categoryOf, type ProgramSummary } from "@/lib/programs";
import { useSelection } from "@/lib/use-selection";
import { ButtonLink } from "./ButtonLink";

/** Stays at the bottom of the screen: the chosen program and the way to the form. */
export function SelectionBar({ programs, lang, d }: { programs: ProgramSummary[]; lang: Lang; d: Dictionary }) {
  const { chosen } = useSelection(programs);
  if (!chosen) return null;
  const category = categoryOf(chosen);

  return (
    <section
      aria-label={d.yourChoice}
      className="sticky bottom-0 z-10 mt-8 rounded-t-lg border border-b-0 border-line border-t-4 border-t-gold bg-white p-3 shadow-[0_-8px_24px_rgb(43_47_50/0.12)] sm:p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div
          aria-live="polite"
          className="min-w-0 border-s-4 ps-3 leading-snug"
          style={{ borderColor: category.color }}
        >
          <p className="text-sm text-muted">{d.yourChoice}</p>
          <p className="font-bold">{chosen.title[lang]}</p>
          <p className="hidden text-sm text-muted sm:block">
            {category.title[lang]} | {formatDate(chosen.start, lang)}
          </p>
        </div>
        <ButtonLink href={`/${lang}/register`}>{d.continueToForm}</ButtonLink>
      </div>
    </section>
  );
}
