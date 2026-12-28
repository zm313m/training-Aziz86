import type { Dictionary } from "./dictionary";
import { formatHijri, toHijri, type HijriDate } from "./hijri";
import { formatDate, kuwaitDay, type Lang } from "./i18n";
import type { educationLevels } from "./nomination";
import { getHijri } from "./prayer-times";
import type { SavedNomination } from "./storage";

/** A saved nomination as label and value pairs, ready to show. */
export async function nominationDetails(n: SavedNomination, lang: Lang, d: Dictionary) {
  const submitted = kuwaitDay(new Date(n.submittedAt));
  const bothDates = (day: string, hijri: HijriDate) => `${formatDate(day, lang)}\n${formatHijri(hijri, lang)}`;

  const details: [string, string][] = [
    [d.reference, n.reference],
    [d.nominationDate, bothDates(submitted, await getHijri(submitted))],
    [d.fullName, n.fullName],
    // The hire date is personal, so its Hijri date is worked out here and not sent to another site.
    [d.hireDate, n.hireDate ? bothDates(n.hireDate, toHijri(n.hireDate)) : "-"],
    [d.civilId, n.civilId ?? "-"],
    [d.jobTitle, n.jobTitle],
    [d.education, d.educationOptions[n.education as (typeof educationLevels)[number]]],
    [d.entity, n.entity],
    [d.department, n.department],
    [d.mobile, n.mobile],
    [d.email, n.email],
  ];
  if (n.reason) details.push([d.reason, n.reason]);
  return details;
}
