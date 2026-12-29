"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { programKey, type FoundProgram } from "@/lib/programs";
import { FieldError } from "./FormField";
import { ProgramCard } from "./ProgramCard";
import { ProgramChooser } from "./ProgramChooser";

type Props = { chosen?: FoundProgram; ready: boolean; lang: Lang; d: Dictionary; error?: string };

/** The chosen program inside the form. It can be changed here without losing what was typed. */
export function ProgramPicker({ chosen, ready, lang, d, error }: Props) {
  const [editing, setEditing] = useState(false);
  const open = editing || (ready && !chosen);

  return (
    <section id="programs" tabIndex={-1} aria-labelledby="programs-title" className="outline-none focus-visible:shadow-none">
      <h2 id="programs-title" className="mb-4 text-xl font-bold">{d.requestedProgram}</h2>
      {chosen && (
        <>
          <input type="hidden" name="program" value={programKey(chosen)} />
          <ProgramCard found={chosen} lang={lang}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setEditing(!open)}
              className="min-h-11 shrink-0 rounded-md px-3 font-semibold text-gold-dark underline-offset-4 hover:underline"
            >
              {open ? d.cancel : d.changeChoice}
            </button>
          </ProgramCard>
        </>
      )}
      <FieldError name="programs" error={error} />
      {open && (
        <div className="mt-4 rounded-lg border border-line p-4">
          <ProgramChooser lang={lang} d={d} showDetails={false} onChosen={() => setEditing(false)} />
        </div>
      )}
    </section>
  );
}
