export const langs = ["ar", "en"] as const;
export type Lang = (typeof langs)[number];
export type Text = Record<Lang, string>;

export const isLang = (value: string): value is Lang =>
  (langs as readonly string[]).includes(value);

export const dirOf = (lang: Lang) => (lang === "ar" ? "rtl" : "ltr");

/** The calendar day in Kuwait, as YYYY-MM-DD. */
export const kuwaitDay = (time = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kuwait" }).format(time);

/** Formats a YYYY-MM-DD date in the chosen language. */
export function formatDate(date: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn-ca-gregory" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** Formats a 24-hour HH:MM time as a 12-hour time in the chosen language. */
export function formatTime(time: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-KW-u-nu-latn" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(new Date(`2000-01-01T${time}:00Z`));
}

function plural(n: number, lang: Lang, ar: { two: string; few: string; many: string }, en: string) {
  if (lang === "en") return `${n} ${en}${n === 1 ? "" : "s"}`;
  if (n === 2) return ar.two;
  return `${n} ${n >= 3 && n <= 10 ? ar.few : ar.many}`;
}

export const formatDays = (n: number, lang: Lang) =>
  plural(n, lang, { two: "يومان", few: "أيام", many: "يومًا" }, "day");
export const formatHours = (n: number, lang: Lang) =>
  plural(n, lang, { two: "ساعتان", few: "ساعات", many: "ساعة" }, "hour");
export const formatPrograms = (n: number, lang: Lang) =>
  plural(n, lang, { two: "برنامجان", few: "برامج", many: "برنامجًا" }, "program");
