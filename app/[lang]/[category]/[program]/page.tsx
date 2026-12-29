import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChooseButton } from "@/components/ChooseButton";
import { Container } from "@/components/Container";
import { ObjectiveList } from "@/components/ObjectiveList";
import { PageHeading } from "@/components/PageHeading";
import { PageNav } from "@/components/PageNav";
import { ProgramFacts } from "@/components/ProgramFacts";
import { SelectionBar } from "@/components/SelectionBar";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { categories, getProgram, programKey, type Program } from "@/lib/programs";

type Props = { params: Promise<{ lang: string; category: string; program: string }> };

export const generateStaticParams = () =>
  categories.flatMap((c) => c.programs.map((p) => ({ category: c.id, program: p.id })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category, program } = await params;
  return isLang(lang) ? { title: getProgram(category, program)?.program.title[lang] } : {};
}

export default async function ProgramPage({ params }: Props) {
  const { lang, category: categoryId, program: programId } = await params;
  const found = getProgram(categoryId, programId);
  if (!isLang(lang) || !found) notFound();
  const { category, program } = found;
  const d = dictionaries[lang];
  const place = category.programs.indexOf(program);
  const link = (p?: Program) => p && { title: p.title[lang], href: `/${lang}/${category.id}/${p.id}` };

  return (
    <Container className="py-8 sm:py-10">
      <PageHeading
        title={program.title[lang]}
        crumbLabel={d.breadcrumb}
        crumbs={[
          { label: d.home, href: `/${lang}` },
          { label: category.title[lang], href: `/${lang}/${category.id}` },
          { label: program.title[lang] },
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-10">
          <section>
            <h2 className="text-2xl font-bold">{d.goal}</h2>
            <p className="mt-3 text-lg">{program.goal[lang]}</p>
          </section>
          <section>
            <h2 className="text-2xl font-bold">{d.objectives}</h2>
            <p className="mt-3 text-muted">{d.objectivesIntro}</p>
            <ObjectiveList items={program.objectives.map((o) => o[lang])} color={category.color} />
          </section>
        </div>
        <aside
          className="flex flex-col gap-6 self-start rounded-lg border-t-4 bg-mist p-5"
          style={{ borderColor: category.color }}
        >
          <ProgramFacts program={program} lang={lang} d={d} />
          <ChooseButton program={programKey(found)} d={d} />
        </aside>
      </div>
      <PageNav
        label={d.programs}
        previousLabel={d.previousProgram}
        nextLabel={d.nextProgram}
        previous={link(category.programs[place - 1])}
        next={link(category.programs[place + 1])}
      />
      <SelectionBar lang={lang} d={d} />
    </Container>
  );
}
