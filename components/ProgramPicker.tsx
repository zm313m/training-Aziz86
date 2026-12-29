"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { maxPrograms } from "@/lib/nomination";
import { findPrograms, programKey } from "@/lib/programs";
import { toggleProgram } from "@/lib/use-selection";
import { FieldError } from "./FormField";
import { ProgramCard } from "./ProgramCard";
import { ProgramChooser } from "./ProgramChooser";

type Props = { selected: string[]; ready: boolean; lang: Lang; d: Dictionary; error?: string };

/** The chosen programs inside the form. They can be changed here without losing what was typed. */
export function ProgramPicker({ selected, ready, lang, d, error }: Props) {
  const [editing, setEditing] = useState(false);
  const open = editing || (ready && selected.length === 0);

  return (
    <section id="programs" tabIndex={-1} aria-labelledby="programs-title" className="outline-none focus-visible:shadow-none">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="programs-title" className="text-xl font-bold">{d.requestedPrograms}</h2>
        <p aria-live="polite" className="font-semibold text-gold-dark">
          {d.countOf.replace("{n}", String(selected.length)).replace("{max}", String(maxPrograms))}
        </p>
      </div>

      <ol className="space-y-3">
        {findPrograms(selected).map((found, i) => {
          const key = programKey(found);
          return (
            <li key={key}>
              <input type="hidden" name="program" value={key} />
              <ProgramCard found={found} number={i + 1} lang={lang}>
                <button
                  type="button"
                  onClick={() => toggleProgram(key)}
                  aria-label={`${d.remove}: ${found.program.title[lang]}`}
                  className="min-h-11 rounded-md px-3 font-semibold text-danger underline-offset-4 hover:underline"
                >
                  {d.remove}
                </button>
              </ProgramCard>
            </li>
          );
        })}
      </ol>
      <FieldError name="programs" error={error} />

      {selected.length > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setEditing(!open)}
          className="mt-4 min-h-12 w-full rounded-md border-2 border-gold-dark px-6 font-semibold text-gold-dark transition-colors hover:bg-mist sm:w-auto"
        >
          {open ? d.doneChoosing : d.changeChoice}
        </button>
      )}
      {open && (
        <div className="mt-4 rounded-lg border border-line p-4">
          <ProgramChooser lang={lang} d={d} showDetails={false} onToggle={() => setEditing(true)} />
        </div>
      )}
    </section>
  );
}
