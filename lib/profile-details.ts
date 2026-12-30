import type { Dictionary } from "./dictionary";
import { formatDate, type Lang } from "./i18n";
import type { Profile } from "./profile";

/** The details of an account with their names, ready to be shown. */
export const profileDetails = (p: Profile, email: string, lang: Lang, d: Dictionary): [string, string][] => [
  [d.fullName, p.fullName],
  [d.civilId, p.civilId],
  [d.email, email],
  [d.department, p.department],
  [d.birthDate, formatDate(p.birthDate, lang)],
  [d.phone, p.phone],
];
