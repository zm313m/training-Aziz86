import type { Dictionary } from "@/lib/dictionary";
import { formatDate, kuwaitDay, type Lang } from "@/lib/i18n";

/** Today's date. */
export function NominationDate({ lang, d }: { lang: Lang; d: Dictionary }) {
  return (
    <dl className="mb-8 rounded-md border border-line px-4 py-3">
      <dt className="text-sm text-muted">{d.nominationDate}</dt>
      <dd className="font-semibold">{formatDate(kuwaitDay(), lang)}</dd>
    </dl>
  );
}
