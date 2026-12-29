"use client";

import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { maxPrograms } from "@/lib/nomination";
import { findPrograms, programKey } from "@/lib/programs";
import { toggleProgram, useSelection } from "@/lib/use-selection";
import { ButtonLink, buttonClass } from "./ButtonLink";

type Props = { lang: Lang; d: Dictionary; /** Also show it before anything is chosen */ always?: boolean };

/** Stays at the bottom of the screen: three places for the chosen programs and the way to the form. */
export function SelectionBar({ lang, d, always }: Props) {
  const { selected } = useSelection();
  const found = findPrograms(selected);
  if (!always && found.length === 0) return null;

  return (
    <section
      aria-label={d.yourChoice}
      className="sticky bottom-0 z-10 mt-8 rounded-t-lg border border-b-0 border-line border-t-4 border-t-gold bg-white p-3 shadow-[0_-8px_24px_rgb(43_47_50/0.12)] sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
        <div className="flex items-center justify-between gap-3 lg:block lg:shrink-0">
          <p className="font-bold">{d.yourChoice}</p>
          <p aria-live="polite" className="font-semibold text-gold-dark">
            {d.countOf.replace("{n}", String(found.length)).replace("{max}", String(maxPrograms))}
          </p>
        </div>
        <ol className="hidden min-w-0 flex-1 grid-cols-3 gap-2 sm:grid">
          {Array.from({ length: maxPrograms }, (_, i) => {
            const item = found[i];
            if (!item) {
              return (
                <li key={i} className="flex min-h-14 items-center justify-center rounded-md border-2 border-dashed border-[#a9aeae] px-2 text-sm text-muted">
                  {d.emptyPlace.replace("{n}", String(i + 1))}
                </li>
              );
            }
            const title = item.program.title[lang];
            return (
              <li
                key={i}
                className="flex min-h-14 items-center gap-1 rounded-md border-s-4 bg-mist ps-3"
                style={{ borderColor: item.category.color }}
              >
                <span className="line-clamp-2 min-w-0 flex-1 text-sm leading-snug font-semibold">{title}</span>
                <button
                  type="button"
                  onClick={() => toggleProgram(programKey(item))}
                  aria-label={`${d.remove}: ${title}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-md text-danger hover:bg-white"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4">
                    <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="2.5" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ol>
        {found.length > 0 ? (
          <ButtonLink href={`/${lang}/register`}>{d.continueToForm}</ButtonLink>
        ) : (
          <button type="button" disabled className={buttonClass}>{d.continueToForm}</button>
        )}
      </div>
    </section>
  );
}
