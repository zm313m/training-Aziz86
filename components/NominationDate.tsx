import type { Dictionary } from "@/lib/dictionary";
import { formatDate, kuwaitDay, type Lang } from "@/lib/i18n";
import { formatHijri } from "@/lib/hijri";
import { getHijri } from "@/lib/prayer-times";

/** Today's date in both calendars. */
export async function NominationDate({ lang, d }: { lang: Lang; d: Dictionary }) {
  const today = kuwaitDay();
  const hijri = formatHijri(await getHijri(today), lang);

  return (
    <dl className="mb-8 grid grid-cols-2 gap-4 rounded-md border border-line px-4 py-3">
      {[[d.nominationDate, formatDate(today, lang)], [d.hijriDate, hijri]].map(([term, value]) => (
        <div key={term}>
          <dt className="text-sm text-muted">{term}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
