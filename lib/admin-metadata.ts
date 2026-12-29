import type { Metadata } from "next";
import { adminTexts } from "./admin-texts";
import { isLang } from "./i18n";

/** The same for every admin page: its name, and out of search engines. */
export async function adminMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: isLang(lang) ? adminTexts[lang].title : undefined, robots: { index: false, follow: false } };
}
