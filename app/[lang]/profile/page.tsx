import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Container } from "@/components/Container";
import { DeleteAccount } from "@/components/DeleteAccount";
import { ProfileBox } from "@/components/ProfileBox";
import { SignOutButton } from "@/components/SignOutButton";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].profile } : {};
}

/** The account's own page. Accounts without details fill them in here before going on. */
export default async function ProfilePage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { email, profile, started, access } = (await getAccount()) ?? redirect(`/${lang}`);
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-10">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{profile ? d.profile : d.completeProfile}</h1>
        {!profile && <p className="mt-2 text-lg text-muted">{d.completeProfileText}</p>}
        <section className="mt-6 rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-8">
          <ProfileBox email={email} profile={profile} started={started} next={access ? `/${lang}/admin` : `/${lang}`} lang={lang} d={d} />
        </section>
        <div className="mt-8">
          <SignOutButton
            lang={lang}
            label={d.signOut}
            className="min-h-12 w-full rounded-md border-2 border-gold-dark bg-white px-6 font-semibold text-gold-dark transition-colors hover:bg-mist sm:w-auto"
          />
        </div>
        <DeleteAccount lang={lang} d={d} />
      </div>
    </Container>
  );
}
