import { toHijri, type HijriDate } from "./hijri";
import { kuwaitDay } from "./i18n";

export const prayers = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type Prayer = (typeof prayers)[number];

export type PrayerTimes = {
  /** YYYY-MM-DD */
  day: string;
  hijri: HijriDate;
  times: Record<Prayer, string>;
};

/** One day's prayer times and Hijri date in Kuwait from aladhan.com, or undefined if not available. */
export async function getPrayerTimes(day = kuwaitDay()): Promise<PrayerTimes | undefined> {
  const date = day.split("-").reverse().join("-");
  // Method 9 is Kuwait's own calculation method.
  const url = `https://api.aladhan.com/v1/timingsByCity/${date}?city=Kuwait&country=Kuwait&method=9`;

  try {
    // The address contains the date, so each day is fetched once and then reused.
    const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return undefined;
    const { data } = await response.json();

    const times = {} as Record<Prayer, string>;
    for (const prayer of prayers) {
      const time = /^\d{2}:\d{2}/.exec(data.timings[prayer])?.[0];
      if (!time) return undefined;
      times[prayer] = time;
    }
    const { day: hijriDay, month, year } = data.date.hijri;
    const hijri = { day: Number(hijriDay), month: Number(month.number), year: Number(year) };
    if (!hijri.day || !hijri.year || !(hijri.month >= 1 && hijri.month <= 12)) return undefined;
    return { day, times, hijri };
  } catch (error) {
    console.warn("Prayer times are not available", error);
    return undefined;
  }
}

/** The Hijri date from aladhan.com, or worked out here if that site does not answer. */
export const getHijri = async (day: string) => (await getPrayerTimes(day))?.hijri ?? toHijri(day);
