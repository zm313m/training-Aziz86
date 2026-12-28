import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { NominationDate } from "@/components/NominationDate";
import { NominationForm } from "@/components/NominationForm";
import { PageHeading } from "@/components/PageHeading";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getProgram, programKey } from "@/lib/programs";

type Props = { params: Promise<{ lang: string; category: string; program: string }> };

// Rendered on each visit, because the form shows today's date.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].formTitle } : {};
}

export default async function RegisterPage({ params }: Props) {
  const { lang, category: categoryId, program: programId } = await params;
  const found = getProgram(categoryId, programId);
  if (!isLang(lang) || !found) notFound();
  const { category, program } = found;
  const d = dictionaries[lang];
  const programHref = `/${lang}/${category.id}/${program.id}`;

  return (
    <Container className="py-8 sm:py-10">
      <PageHeading
        title={d.formTitle}
        crumbLabel={d.breadcrumb}
        crumbs={[
          { label: d.home, href: `/${lang}` },
          { label: category.title[lang], href: `/${lang}/${category.id}` },
          { label: program.title[lang], href: programHref },
          { label: d.formTitle },
        ]}
      >
        {d.formIntro}
      </PageHeading>
      <div className="max-w-3xl">
        <p className="mb-8 rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{d.formWarning}</p>
        <Suspense fallback={<div aria-hidden="true" className="mb-8 h-[78px]" />}>
          <NominationDate lang={lang} d={d} />
        </Suspense>
        <NominationForm lang={lang} firstProgram={programKey(found)} d={d} />
      </div>
    </Container>
  );
}
