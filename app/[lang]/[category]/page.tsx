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
import { categories, getCategory, type Category } from "@/lib/programs";

type Props = { params: Promise<{ lang: string; category: string }> };

export const generateStaticParams = () => categories.map((c) => ({ category: c.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, category } = await params;
  return isLang(lang) ? { title: getCategory(category)?.title[lang] } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { lang, category: id } = await params;
  const category = getCategory(id);
  if (!isLang(lang) || !category) notFound();
  const d = dictionaries[lang];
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
        {category.programs.map((program) => (
          <ProgramDetails key={program.id} found={{ category, program }} lang={lang} d={d} />
        ))}
      </div>
      <PageNav
        label={d.categories}
        previousLabel={d.previousCategory}
        nextLabel={d.nextCategory}
        previous={link(categories[place - 1])}
        next={link(categories[place + 1])}
      />
      <SelectionBar lang={lang} d={d} />
    </Container>
  );
}
