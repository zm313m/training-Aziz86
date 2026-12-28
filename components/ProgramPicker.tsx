"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, type Lang } from "@/lib/i18n";
import { maxPrograms } from "@/lib/nomination";
import { categories, findPrograms, programKey } from "@/lib/programs";
import { FieldError } from "./FormField";
import { ProgramCard } from "./ProgramCard";

type Props = {
  selected: string[];
  onChange: (keys: string[]) => void;
  lang: Lang;
  d: Dictionary;
  error?: string;
};

/** The participant's requested programs: up to three. */
export function ProgramPicker({ selected, onChange, lang, d, error }: Props) {
  const [choice, setChoice] = useState("");
  const full = selected.length >= maxPrograms;

  function add() {
    if (!choice || full) return;
    onChange([...selected, choice]);
    setChoice("");
  }

  return (
    <section id="programs" tabIndex={-1} aria-labelledby="programs-title" className="outline-none focus-visible:shadow-none">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="programs-title" className="text-xl font-bold">{d.requestedPrograms}</h2>
        <p aria-live="polite" className="font-semibold text-gold-dark">
          {d.countOf.replace("{n}", String(selected.length)).replace("{max}", String(maxPrograms))}
        </p>
      </div>
      <p className="mb-4 text-muted">{d.programsLimitNote}</p>

      <ol className="space-y-3">
        {findPrograms(selected).map((found, i) => {
          const key = programKey(found);
          return (
            <li key={key}>
              <input type="hidden" name="program" value={key} />
              <ProgramCard found={found} number={i + 1} lang={lang}>
                {selected.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onChange(selected.filter((k) => k !== key))}
                    aria-label={`${d.remove}: ${found.program.title[lang]}`}
                    className="min-h-11 rounded-md px-3 font-semibold text-danger underline-offset-4 hover:underline"
                  >
                    {d.remove}
                  </button>
                )}
              </ProgramCard>
            </li>
          );
        })}
      </ol>

      {!full && (
        <div className="mt-4 rounded-lg border border-dashed border-[#7d8484] p-4">
          <label htmlFor="add-program" className="mb-1 block font-semibold">{d.addProgramLabel}</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              id="add-program"
              value={choice}
              onChange={(event) => setChoice(event.target.value)}
              className="min-h-12 w-full min-w-0 rounded-md border border-[#7d8484] bg-white px-3"
            >
              <option value="">{d.choose}</option>
              {categories.map((category) => (
                <optgroup key={category.id} label={category.title[lang]}>
                  {category.programs.map((program) => {
                    const key = programKey({ category, program });
                    return (
                      <option key={key} value={key} disabled={selected.includes(key)}>
                        {program.title[lang]} ({formatDate(program.start, lang)})
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
            <button
              type="button"
              onClick={add}
              disabled={!choice}
              className="min-h-12 shrink-0 rounded-md border-2 border-gold-dark px-6 font-semibold text-gold-dark transition-colors hover:bg-mist disabled:opacity-50"
            >
              {d.add}
            </button>
          </div>
        </div>
      )}
      <FieldError name="programs" error={error} />
    </section>
  );
}
