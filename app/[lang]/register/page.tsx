import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { NominationDate } from "@/components/NominationDate";
import { NominationForm } from "@/components/NominationForm";
import { PageHeading } from "@/components/PageHeading";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";
import { summarise } from "@/lib/programs";
import { requireAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].formTitle } : {};
}

export default async function RegisterPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { email, profile } = await requireAccount(lang);
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-10">
      <PageHeading
        title={d.formTitle}
        crumbLabel={d.breadcrumb}
        crumbs={[{ label: d.home, href: `/${lang}` }, { label: d.formTitle }]}
      >
        {d.formIntro} {d.limitNote}
      </PageHeading>
      <div className="max-w-3xl">
        <p className="mb-8 rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{d.formWarning}</p>
        <Suspense fallback={<div aria-hidden="true" className="mb-8 h-[78px]" />}>
          <NominationDate lang={lang} d={d} />
        </Suspense>
        <NominationForm
          programs={(await getPrograms()).map(summarise)}
          employee={{ fullName: profile.fullName, civilId: profile.civilId, department: profile.department, mobile: profile.phone, email }}
          lang={lang}
          d={d}
        />
      </div>
    </Container>
  );
}
