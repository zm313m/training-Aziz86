import type { Dictionary } from "./dictionary";
import { formatDate, kuwaitDay, type Lang } from "./i18n";
import type { educationLevels } from "./nomination";
import type { SavedRequest } from "./request-store";

/** A saved nomination as label and value pairs, ready to show. */
export function nominationDetails(n: SavedRequest, lang: Lang, d: Dictionary) {
  const details: [string, string][] = [
    [d.reference, n.reference],
    [d.nominationDate, formatDate(kuwaitDay(n.submittedAt), lang)],
    [d.fullName, n.fullName],
    [d.hireDate, formatDate(n.hireDate, lang)],
    [d.civilId, n.civilId],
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
