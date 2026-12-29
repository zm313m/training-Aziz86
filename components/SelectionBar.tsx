"use client";

import type { Dictionary } from "@/lib/dictionary";
import { formatDate, type Lang } from "@/lib/i18n";
import { useSelection } from "@/lib/use-selection";
import { ButtonLink, buttonClass } from "./ButtonLink";

type Props = { lang: Lang; d: Dictionary; /** Also show it before anything is chosen */ always?: boolean };

/** Stays at the bottom of the screen: the chosen program and the way to the form. */
export function SelectionBar({ lang, d, always }: Props) {
  const { chosen } = useSelection();
  if (!always && !chosen) return null;

  return (
    <section
      aria-label={d.yourChoice}
      className="sticky bottom-0 z-10 mt-8 rounded-t-lg border border-b-0 border-line border-t-4 border-t-gold bg-white p-3 shadow-[0_-8px_24px_rgb(43_47_50/0.12)] sm:p-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div
          aria-live="polite"
          className="min-w-0 border-s-4 ps-3 leading-snug"
          style={{ borderColor: chosen?.category.color ?? "var(--color-line)" }}
        >
          <p className="text-sm text-muted">{d.yourChoice}</p>
          <p className={chosen ? "font-bold" : "text-muted"}>{chosen ? chosen.program.title[lang] : d.nothingChosen}</p>
          {chosen && (
            <p className="hidden text-sm text-muted sm:block">
              {chosen.category.title[lang]} | {formatDate(chosen.program.start, lang)}
            </p>
          )}
        </div>
        {chosen ? (
          <ButtonLink href={`/${lang}/register`}>{d.continueToForm}</ButtonLink>
        ) : (
          <button type="button" disabled className={buttonClass}>{d.continueToForm}</button>
        )}
      </div>
    </section>
  );
}
