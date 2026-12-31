import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { HelpSection } from "@/components/HelpSection";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteNav, type NavItem } from "@/components/SiteNav";
import { dictionaries } from "@/lib/dictionary";
import { adminTexts } from "@/lib/admin-texts";
import { dirOf, isLang } from "@/lib/i18n";
import { getAccount } from "@/lib/session";
import "../globals.css";

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-plex",
});

type Props = { params: Promise<{ lang: string }> };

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
  // Without an account there is nowhere to go yet. When the database does not answer, the page itself says so.
  const account = await getAccount().catch(() => undefined);
  const pages: NavItem[] = [{ path: "", label: d.home }, { path: "/profile", label: d.profile }];
  if (account?.access) pages.push({ path: "/requests", also: "/admin/requests", label: adminTexts[lang].requests });
  if (account?.approvals !== undefined) {
    pages.push({ path: "/approvals", label: account.approvals ? `${d.approvals} (${account.approvals})` : d.approvals });
  }
  if (account?.newAnswers) pages.push({ path: "/questions", label: `${d.newAnswers} (${account.newAnswers})` });
  if (account?.access) pages.push({ path: "/admin", label: adminTexts[lang].title });

  return (
    <html lang={lang} dir={dirOf(lang)} className={plex.variable}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-3">
          {d.skip}
        </a>
        <SiteHeader person={account && { name: account.name, photo: account.photo, notices: account.newDecisions }} lang={lang} d={d} />
        {account && <SiteNav items={pages} label={d.mainMenu} signOut={d.signOut} lang={lang} />}
        <main id="main">{children}</main>
        <HelpSection canAsk={Boolean(account?.profile)} lang={lang} d={d} />
        <SiteFooter d={d} />
      </body>
    </html>
  );
}
