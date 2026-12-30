import { notFound, redirect } from "next/navigation";
import { SignInForm } from "@/components/admin/SignInForm";
import { Container } from "@/components/Container";
import { getStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function AdminSignIn({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  if (await getStaff()) redirect(`/${lang}/admin`);
  const t = adminTexts[lang];

  return (
    <Container className="py-10 sm:py-16">
      <div className="mx-auto max-w-md rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-8">
        <h1 className="text-3xl font-bold">{t.signInTitle}</h1>
        <p className="mt-2 mb-6 text-muted">{t.signInText}</p>
        <SignInForm lang={lang} d={dictionaries[lang]} t={t} />
      </div>
    </Container>
  );
}
