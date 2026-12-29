"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { formatHijri, toHijri } from "@/lib/hijri";
import type { Lang } from "@/lib/i18n";
import { isPastDay } from "@/lib/nomination";
import { FormField } from "./FormField";

type Props = { lang: Lang; d: Dictionary; error?: string; defaultDay?: string };

/** Hire date, with its Hijri date shown underneath once a valid day is chosen. */
export function HireDateField({ lang, d, error, defaultDay = "" }: Props) {
  const [day, setDay] = useState(defaultDay);

  return (
    <div>
      <FormField name="hireDate" label={d.hireDate} error={error}>
        {(control) => (
          <input
            type="date"
            autoComplete="off"
            defaultValue={defaultDay}
            {...control}
            onChange={(event) => setDay(event.target.value)}
          />
        )}
      </FormField>
      <p aria-live="polite" className="mt-1 text-sm text-muted">
        {isPastDay(day) && `${d.hijriEquivalent} ${formatHijri(toHijri(day), lang)}`}
      </p>
    </div>
  );
}
