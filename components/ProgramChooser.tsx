"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { categories, programKey } from "@/lib/programs";
import { chooseProgram, useSelection } from "@/lib/use-selection";
import { CheckIcon, ProgramOption } from "./ProgramOption";

type Props = { lang: Lang; d: Dictionary; showDetails?: boolean; onChosen?: () => void };

/** Category buttons with the programs of the open category underneath, ready to choose. */
export function ProgramChooser({ lang, d, showDetails = true, onChosen }: Props) {
  const [openId, setOpenId] = useState(categories[0].id);
  const { chosen } = useSelection();
  const category = categories.find((c) => c.id === openId) ?? categories[0];

  return (
    <div>
      <div role="group" aria-label={d.categories} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((c) => {
          const open = c.id === category.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={open}
              onClick={() => setOpenId(c.id)}
              className="flex min-h-14 items-center justify-center gap-2 rounded-md border-2 px-2 py-1 leading-snug font-semibold transition-colors"
              style={{ borderColor: c.color, backgroundColor: open ? c.color : "white", color: open ? "white" : c.color }}
            >
              {c.title[lang]}
              {chosen?.category.id === c.id && <CheckIcon className="size-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <p className="font-semibold">{category.summary[lang]}</p>
        <p className="text-sm text-muted">{d.forWhom}: {category.audience[lang]}</p>
      </div>

      <ul className="mt-4 grid gap-3 sm:gap-4 md:grid-cols-2">
        {category.programs.map((program) => (
          <li key={program.id}>
            <ProgramOption
              found={{ category, program }}
              chosen={chosen?.program === program}
              onChoose={() => {
                chooseProgram(programKey({ category, program }));
                onChosen?.();
              }}
              showDetails={showDetails}
              lang={lang}
              d={d}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
