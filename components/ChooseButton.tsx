"use client";

import type { Dictionary } from "@/lib/dictionary";
import { programKey } from "@/lib/programs";
import { chooseProgram, useSelection } from "@/lib/use-selection";
import { buttonClass } from "./ButtonLink";

/** Chooses the program whose page is open, or takes it back. */
export function ChooseButton({ program, d }: { program: string; d: Dictionary }) {
  const { chosen } = useSelection();
  const isChosen = chosen && programKey(chosen) === program;

  return (
    <button
      type="button"
      onClick={() => chooseProgram(isChosen ? "" : program)}
      className={
        isChosen
          ? "min-h-12 w-full rounded-md border-2 border-gold-dark bg-white px-6 py-2 font-semibold text-gold-dark"
          : `${buttonClass} w-full`
      }
    >
      {isChosen ? d.unchoose : d.chooseProgram}
    </button>
  );
}
