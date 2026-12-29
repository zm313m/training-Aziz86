"use client";

import type { Dictionary } from "@/lib/dictionary";
import { programKey } from "@/lib/programs";
import { chooseProgram, useSelection } from "@/lib/use-selection";
import { buttonClass } from "./ButtonLink";

/** Chooses a program, or takes the choice back. */
export function ChooseButton({ program, title, d }: { program: string; title: string; d: Dictionary }) {
  const { chosen } = useSelection();
  const isChosen = chosen && programKey(chosen) === program;
  const label = isChosen ? d.unchoose : d.chooseProgram;

  return (
    <button
      type="button"
      aria-label={`${label}: ${title}`}
      onClick={() => chooseProgram(isChosen ? "" : program)}
      className={
        isChosen
          ? "min-h-12 w-full rounded-md border-2 border-gold-dark bg-white px-6 py-2 font-semibold text-gold-dark"
          : `${buttonClass} w-full`
      }
    >
      {label}
    </button>
  );
}
