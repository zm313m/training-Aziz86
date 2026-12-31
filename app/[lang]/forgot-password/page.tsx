import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ForgotPassword } from "@/components/ForgotPassword";
import { PasswordCard } from "@/components/PasswordCard";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].forgotTitle } : {};
}

/** Open to visitors: sends a link to people who forgot their password. */
export default async function ForgotPasswordPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <PasswordCard title={d.forgotTitle} text={d.forgotText} link={{ href: `/${lang}`, label: d.backToSignIn }}>
      <ForgotPassword lang={lang} d={d} />
    </PasswordCard>
  );
}
