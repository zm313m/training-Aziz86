import { dictionaries } from "./dictionary";
import { formatDate, langs, dirOf } from "./i18n";
import { sendMail } from "./mail";
import type { Decision } from "./request-store";
import { call } from "./supabase";

// Server only. The email that says a request was approved or rejected.

const site = "https://training-aziz86.vercel.app";
type Row = {
  email: string;
  full_name: string;
  reference: string;
  decision: Decision;
  rejection_reason: string | null;
  title_ar: string;
  title_en: string;
  start_date: string;
};

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function write(row: Row) {
  const parts = langs.map((lang) => {
    const d = dictionaries[lang];
    const lines = [
      `${d.mailHello} ${row.full_name}`,
      d.mailDecision[row.decision],
      `${lang === "ar" ? row.title_ar : row.title_en} | ${formatDate(row.start_date, lang)}`,
      `${d.reference}: ${row.reference}`,
      ...(row.rejection_reason ? [`${d.rejectionReason}: ${row.rejection_reason}`] : []),
      d.mailNext[row.decision],
    ];
    return { lang, lines, link: `${site}/${lang}/notifications`, open: d.openNotices };
  });
  const html = parts.map(({ lang, lines, link, open }) => {
    const [hello, decision, program, ...rest] = lines.map(escape);
    return `<div dir="${dirOf(lang)}" lang="${lang}" style="font-family:Tahoma,Arial,sans-serif;font-size:16px;line-height:1.7;color:#2b2f30;text-align:${lang === "ar" ? "right" : "left"}">
<p>${hello}</p><p>${decision}</p><p style="border-${lang === "ar" ? "right" : "left"}:4px solid #ccae84;background:#f4f3ef;padding:12px 16px;font-weight:bold">${program}</p>${rest.map((line) => `<p style="white-space:pre-line">${line}</p>`).join("")}
<p><a href="${link}" style="display:inline-block;background:#775a2c;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold">${escape(open)}</a></p></div>`;
  });
  return {
    subject: parts.map(({ lang }) => dictionaries[lang].mailSubject[row.decision]).join(" | "),
    text: parts.map(({ lines, link }) => [...lines, link].join("\n")).join("\n\n"),
    html: html.join('<hr style="border:0;border-top:1px solid #d9dcdc;margin:24px 0">'),
  };
}

/**
 * Tells the participant by email that their request was approved, or rejected and why. Does nothing when it was sent before.
 * The decision stands even if the email fails: the bell on the site shows it all the same.
 */
export async function mailDecision(token: string, id: string) {
  try {
    const row = await call<Row | null>("take_decision_mail", { p_id: Number(id) }, token);
    if (!row) return;
    try {
      await sendMail({ to: row.email, ...write(row) });
    } catch (error) {
      await call<void>("return_decision_mail", { p_id: Number(id) }, token);
      throw error;
    }
  } catch (error) {
    // Only the reason, as the full error can repeat the address.
    console.error("Could not send the email about a decision:", error instanceof Error ? ((error as { code?: string }).code ?? error.name) : "unknown");
  }
}
