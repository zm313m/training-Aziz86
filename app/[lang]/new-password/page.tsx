import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkedPassword } from "@/components/LinkedPassword";
import { NewPassword } from "@/components/NewPassword";
import { PasswordCard } from "@/components/PasswordCard";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ token?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  // The address holds the key to the account, so it is not passed on to other sites.
  return isLang(lang) ? { title: dictionaries[lang].newPasswordTitle, referrer: "no-referrer", robots: { index: false } } : {};
}

/** Where the link in the email leads. */
export default async function NewPasswordPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token } = await searchParams;
  const d = dictionaries[lang];
  // The email of Supabase puts what is needed after the #, which only the browser can read.
  if (typeof token !== "string" || !token) return <LinkedPassword lang={lang} d={d} />;

  return (
    <PasswordCard
      title={d.newPasswordTitle}
      text={d.newPasswordText}
      link={{ href: `/${lang}/forgot-password`, label: d.askNewLink }}
    >
      <NewPassword link={token} lang={lang} d={d} />
    </PasswordCard>
  );
}
