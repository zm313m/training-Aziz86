import type { AdminTexts } from "./admin-texts";
import type { Dictionary } from "./dictionary";
import { formatDate, formatDays, type Lang } from "./i18n";
import { categoryOf, type Program } from "./programs";

/** When a program is held and who it is for, as label and value pairs. */
export function programDetails(program: Program, lang: Lang, d: Dictionary, t: AdminTexts) {
  const details: [string, string][] = [
    [t.category, categoryOf(program).title[lang]],
    [d.start, formatDate(program.start, lang)],
    [d.duration, formatDays(program.days, lang)],
    [d.period, d.periods[program.period]],
  ];
  if (program.for[lang]) details.push([d.directedTo, program.for[lang]]);
  return details;
}
