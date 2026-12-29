"use client";

import type { Dictionary } from "@/lib/dictionary";
import { chooseProgram, useChosenId } from "@/lib/use-selection";
import { buttonClass } from "./ButtonLink";

/** Chooses a program, or takes the choice back. */
export function ChooseButton({ id, title, d }: { id: number; title: string; d: Dictionary }) {
  const isChosen = useChosenId() === String(id);
  const label = isChosen ? d.unchoose : d.chooseProgram;

  return (
    <button
      type="button"
      aria-label={`${label}: ${title}`}
      onClick={() => chooseProgram(isChosen ? undefined : id)}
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
