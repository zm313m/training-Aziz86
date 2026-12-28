import type { Lang, Text } from "./i18n";

export type HijriDate = { day: number; month: number; year: number };

const months: Text[] = [
  { ar: "محرم", en: "Muharram" },
  { ar: "صفر", en: "Safar" },
  { ar: "ربيع الأول", en: "Rabi al-Awwal" },
  { ar: "ربيع الآخر", en: "Rabi al-Thani" },
  { ar: "جمادى الأولى", en: "Jumada al-Ula" },
  { ar: "جمادى الآخرة", en: "Jumada al-Akhirah" },
  { ar: "رجب", en: "Rajab" },
  { ar: "شعبان", en: "Shaban" },
  { ar: "رمضان", en: "Ramadan" },
  { ar: "شوال", en: "Shawwal" },
  { ar: "ذو القعدة", en: "Dhu al-Qidah" },
  { ar: "ذو الحجة", en: "Dhu al-Hijjah" },
];

export const formatHijri = ({ day, month, year }: HijriDate, lang: Lang) =>
  `${day} ${months[month - 1][lang]} ${year} ${lang === "ar" ? "هـ" : "AH"}`;

/** Works out the Hijri date without the internet (Umm al-Qura calendar). `date` is YYYY-MM-DD. */
export function toHijri(date: string): HijriDate {
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(new Date(`${date}T00:00:00Z`));
  const read = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { day: read("day"), month: read("month"), year: read("year") };
}
