"use client";

import type { Dictionary } from "@/lib/dictionary";
import type { Lang } from "@/lib/i18n";
import { useSelection } from "@/lib/use-selection";

/** Confirms the chosen program and says where to go next. */
export function ChoiceNote({ lang, d }: { lang: Lang; d: Dictionary }) {
  const { chosen } = useSelection();
  return (
    <div role="status" className="mt-5 min-h-14">
      {chosen && (
        <p className="border-s-4 ps-3" style={{ borderColor: chosen.category.color }}>
          {d.yourChoice}: <strong>{chosen.program.title[lang]}</strong>
          <span className="block text-muted">{d.whereNext}</span>
        </p>
      )}
    </div>
  );
}
