import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { NominationForm } from "@/components/NominationForm";
import { PageHeading } from "@/components/PageHeading";
import { ProgramFacts } from "@/components/ProgramFacts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { categories, getProgram } from "@/lib/programs";

type Props = { params: Promise<{ lang: string; category: string; program: string }> };

export const generateStaticParams = () =>
  categories.flatMap((c) => c.programs.map((p) => ({ category: c.id, program: p.id })));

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
      <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:gap-10">
        <aside
          className="self-start rounded-lg border-t-4 bg-mist p-5 lg:order-last"
          style={{ borderColor: category.color }}
        >
          <p className="text-sm text-muted">{category.title[lang]}</p>
          <h2 className="mb-5 text-xl font-bold">
            <Link href={programHref} className="underline-offset-4 hover:underline">{program.title[lang]}</Link>
          </h2>
          <ProgramFacts program={program} lang={lang} d={d} />
        </aside>
        <div>
          <p className="mb-8 rounded-md border border-gold bg-[#fbf6ee] px-4 py-3">{d.formWarning}</p>
          <NominationForm
            categoryId={category.id}
            programId={program.id}
            programTitle={program.title[lang]}
            d={d}
          />
        </div>
      </div>
    </Container>
  );
}
