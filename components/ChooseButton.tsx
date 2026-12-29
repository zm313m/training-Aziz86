"use client";

import type { Dictionary } from "@/lib/dictionary";
import { toggleProgram, useSelection } from "@/lib/use-selection";
import { buttonClass } from "./ButtonLink";

/** Chooses the program whose page is open, or takes it back. */
export function ChooseButton({ programKey, d }: { programKey: string; d: Dictionary }) {
  const { selected, full } = useSelection();
  const chosen = selected.includes(programKey);
  const blocked = full && !chosen;

  return (
    <div>
      <button
        type="button"
        aria-pressed={chosen}
        disabled={blocked}
        onClick={() => toggleProgram(programKey)}
        className={
          chosen
            ? "min-h-12 w-full rounded-md border-2 border-gold-dark bg-white px-6 py-2 font-semibold text-gold-dark"
            : `${buttonClass} w-full`
        }
      >
        {chosen ? d.unchoose : d.chooseProgram}
      </button>
      {blocked && <p className="mt-2 text-sm font-semibold text-gold-dark">{d.limitReached}</p>}
    </div>
  );
}
