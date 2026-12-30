import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/Container";
import { SignInBox } from "@/components/SignInBox";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { safeNext } from "@/lib/profile";
import { getAccount } from "@/lib/session";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ next?: string | string[]; done?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  // The address can hold the private page to open afterwards, so it is not passed on to other sites.
  return { title: isLang(lang) ? dictionaries[lang].signInTitle : undefined, referrer: "no-referrer" };
}

/** The first screen of the site. No other opens without signing in here. */
export default async function SignInPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { next: wanted, done } = await searchParams;
  const next = safeNext(wanted, `/${lang}`);
  if (await getAccount()) redirect(next);
  const d = dictionaries[lang];

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto max-w-lg">
        {done === "deleted" && (
          <p role="status" className="mb-6 rounded-md border border-[#2f6b45] bg-[#eef6f0] px-4 py-3 font-semibold text-[#24543a]">
            {d.accountDeleted}
          </p>
        )}
        <div className="rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-8">
          <h1 className="text-3xl font-bold">{d.siteTitle}</h1>
          <p className="mt-2 mb-6 text-muted">{d.signInText}</p>
          <SignInBox next={next} d={d} />
        </div>
      </div>
    </Container>
  );
}
