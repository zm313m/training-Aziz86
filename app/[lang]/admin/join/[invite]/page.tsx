import { notFound } from "next/navigation";
import { JoinForm } from "@/components/admin/JoinForm";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { findInvite } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

/** Where the link sent to a new staff member leads. */
export default async function Join({ params }: { params: Promise<{ lang: string; invite: string }> }) {
  const { lang, invite } = await params;
  if (!isLang(lang)) notFound();
  const name = await findInvite(invite);
  const t = adminTexts[lang];

  return (
    <Container className="py-10 sm:py-16">
      <div className="mx-auto max-w-md rounded-lg border border-line border-t-4 border-t-gold bg-white p-5 shadow-sm sm:p-8">
        <h1 className="text-3xl font-bold">{name ? t.joinTitle : t.inviteGone}</h1>
        {name && <p className="mt-3 text-xl font-semibold wrap-anywhere"><bdi>{name}</bdi></p>}
        <p className="mt-2 mb-6 text-muted">{name ? t.joinText : t.inviteGoneText}</p>
        {name ? (
          <JoinForm invite={invite} lang={lang} d={dictionaries[lang]} t={t} />
        ) : (
          <ButtonLink href={`/${lang}/admin/sign-in`}>{t.signIn}</ButtonLink>
        )}
      </div>
    </Container>
  );
}
