import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountPanel } from "@/components/AccountPanel";
import { CategoryGrid } from "@/components/CategoryGrid";
import { Container } from "@/components/Container";
import { HomeHero } from "@/components/HomeHero";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { safeNext } from "@/lib/profile";
import { getAccount } from "@/lib/session";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ next?: string | string[]; done?: string | string[] }>;
};

// The address can hold the private page to open after signing in, so it is not passed on to other sites.
export const metadata: Metadata = { referrer: "no-referrer" };

/** The first screen: the categories and, for visitors, signing in beside them. Nothing else opens without an account. */
export default async function HomePage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { next: wanted, done } = await searchParams;
  const home = `/${lang}`;
  const next = safeNext(wanted, home);
  const account = await getAccount();
  if (account && !account.profile) redirect(`${home}/profile`);
  if (account && next !== home) redirect(next);
  const d = dictionaries[lang];

  return (
    <>
      <HomeHero d={d} />
      <Container className={`py-8 sm:py-10 ${account ? "" : "grid items-start gap-10 lg:grid-cols-[25rem_minmax(0,1fr)]"}`}>
        {!account && <AccountPanel next={next} asked={next !== home} deleted={done === "deleted"} d={d} />}
        <section id="categories" aria-labelledby="choose-title">
          <h2 id="choose-title" className="text-2xl font-bold sm:text-3xl">{d.chooseTitle}</h2>
          <p className="mt-1 mb-6 text-lg text-muted">{account ? d.chooseText : d.chooseAfterSignIn}</p>
          <CategoryGrid lang={lang} d={d} visitor={!account} />
        </section>
      </Container>
    </>
  );
}
