import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryTabs } from "@/components/CategoryTabs";
import { Container } from "@/components/Container";
import { PageHeading } from "@/components/PageHeading";
import { PageNav } from "@/components/PageNav";
import { ProgramDetails } from "@/components/ProgramDetails";
import { SelectionBar } from "@/components/SelectionBar";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { categories, getCategory, type Category } from "@/lib/categories";
import { getPrograms } from "@/lib/program-store";
import { summarise } from "@/lib/programs";

type Props = { params: Promise<{ lang: string; category: string }> };

// Read on each visit, so a change in the database shows at once.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category } = await params;
  return isLang(lang) ? { title: getCategory(category)?.title[lang] } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { lang, category: id } = await params;
  const category = getCategory(id);
  if (!isLang(lang) || !category) notFound();
  const d = dictionaries[lang];
  const programs = await getPrograms();
  const listed = programs.filter((p) => p.category === category.id);
  const place = categories.indexOf(category);
  const link = (c?: Category) => c && { title: c.title[lang], href: `/${lang}/${c.id}` };

  return (
    <Container className="py-8 sm:py-10">
      <PageHeading
        title={category.title[lang]}
        crumbLabel={d.breadcrumb}
        crumbs={[{ label: d.home, href: `/${lang}` }, { label: category.title[lang] }]}
      >
        <p>{category.summary[lang]}</p>
        <p className="mt-1 text-base">{d.forWhom}: {category.audience[lang]}</p>
      </PageHeading>
      <CategoryTabs current={category.id} lang={lang} label={d.categories} />
      <h2 className="mb-4 mt-10 text-2xl font-bold">{d.programs}</h2>
      <div className="space-y-6">
        {listed.map((program) => (
          <ProgramDetails key={program.id} program={program} lang={lang} d={d} />
        ))}
        {listed.length === 0 && <p className="text-lg text-muted">{d.noPrograms}</p>}
      </div>
      <PageNav
        label={d.categories}
        previousLabel={d.previousCategory}
        nextLabel={d.nextCategory}
        previous={link(categories[place - 1])}
        next={link(categories[place + 1])}
      />
      <SelectionBar programs={programs.map(summarise)} lang={lang} d={d} />
    </Container>
  );
}
