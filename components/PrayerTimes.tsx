import type { Dictionary } from "@/lib/dictionary";
import { formatHijri } from "@/lib/hijri";
import { formatDate, formatTime, type Lang } from "@/lib/i18n";
import { getPrayerTimes, prayers } from "@/lib/prayer-times";
import { Container } from "./Container";

/** Today's prayer times in Kuwait. */
export async function PrayerTimes({ lang, d }: { lang: Lang; d: Dictionary }) {
  const today = await getPrayerTimes();

  return (
    <section className="border-b border-line">
      <Container className="py-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 className="text-xl font-bold">{d.prayerTitle}</h2>
          {today && (
            <p className="text-sm text-muted">
              {formatDate(today.day, lang)} <span aria-hidden="true">|</span> {formatHijri(today.hijri, lang)}
            </p>
          )}
        </div>
        {today ? (
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {prayers.map((prayer) => (
              <div key={prayer} className="rounded-md border-t-2 border-gold bg-mist px-3 py-2 text-center">
                <dt className="text-sm text-muted">{d.prayers[prayer]}</dt>
                <dd className="text-lg font-bold">{formatTime(today.times[prayer], lang)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-muted">{d.prayerUnavailable}</p>
        )}
      </Container>
    </section>
  );
}

/** Holds the space while the times load, so the page does not jump. */
export function PrayerTimesLoading() {
  return <div aria-hidden="true" className="h-[334px] border-b border-line sm:h-[236px] lg:h-[158px]" />;
}
