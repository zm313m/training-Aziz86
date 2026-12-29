import { toHijri, type HijriDate } from "./hijri";

/** The Hijri date in Kuwait from aladhan.com, or worked out here if that site does not answer. */
export async function getHijri(day: string): Promise<HijriDate> {
  const date = day.split("-").reverse().join("-");
  // Method 9 is Kuwait's own calculation method.
  const url = `https://api.aladhan.com/v1/timingsByCity/${date}?city=Kuwait&country=Kuwait&method=9`;

  try {
    // The address contains the date, so each day is fetched once and then reused.
    const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return toHijri(day);
    const { day: hijriDay, month, year } = (await response.json()).data.date.hijri;
    const hijri = { day: Number(hijriDay), month: Number(month.number), year: Number(year) };
    return hijri.day && hijri.year && hijri.month >= 1 && hijri.month <= 12 ? hijri : toHijri(day);
  } catch (error) {
    console.warn("aladhan.com did not answer", error);
    return toHijri(day);
  }
}
