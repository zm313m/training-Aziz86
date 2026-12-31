import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { ForgotPassword } from "@/components/ForgotPassword";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].forgotTitle } : {};
}

/** Open to visitors: a new password for people who forgot theirs. */
export default async function ForgotPasswordPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-12">
      <div className="mx-auto max-w-md rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-8">
        <h1 className="mb-2 text-3xl font-bold">{d.forgotTitle}</h1>
        <ForgotPassword lang={lang} d={d} />
        <p className="mt-2 border-t border-line pt-2">
          <Link href={`/${lang}`} className="inline-flex min-h-11 items-center font-semibold text-gold-dark underline-offset-4 hover:underline">{d.backToSignIn}</Link>
        </p>
      </div>
    </Container>
  );
}
