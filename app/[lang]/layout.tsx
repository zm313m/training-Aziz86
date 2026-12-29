import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteNav } from "@/components/SiteNav";
import { dictionaries } from "@/lib/dictionary";
import { dirOf, isLang, langs } from "@/lib/i18n";
import "../globals.css";

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-plex",
});

type Props = { params: Promise<{ lang: string }> };

export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const d = dictionaries[lang];
  return {
    title: { default: `${d.siteTitle} | ${d.org}`, template: `%s | ${d.org}` },
    description: d.heroText,
  };
}

export default async function LangLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <html lang={lang} dir={dirOf(lang)} className={plex.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-3">
          {d.skip}
        </a>
        <SiteHeader lang={lang} d={d} />
        <SiteNav lang={lang} d={d} />
        <main id="main">{children}</main>
        <SiteFooter lang={lang} d={d} />
      </body>
    </html>
  );
}
