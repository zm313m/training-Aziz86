import type { Metadata } from "next";
import { adminTexts } from "./admin-texts";
import { isLang } from "./i18n";

type Props = { params: Promise<{ lang: string }> };

/** The name of the page, and out of search engines. */
const named = (name: "title" | "requests") => async ({ params }: Props): Promise<Metadata> => {
  const { lang } = await params;
  return { title: isLang(lang) ? adminTexts[lang][name] : undefined, robots: { index: false, follow: false } };
};

/** The same for every admin page. */
export const adminMetadata = named("title");
export const requestsMetadata = named("requests");
