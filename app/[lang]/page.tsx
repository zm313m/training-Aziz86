import { notFound } from "next/navigation";
import { CategoryFolder } from "@/components/CategoryFolder";
import { Container } from "@/components/Container";
import { HomeHero } from "@/components/HomeHero";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { categories } from "@/lib/programs";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <>
      <HomeHero d={d} />
      <Container className="py-10 sm:py-14">
        <h2 className="mb-6 text-2xl font-bold">{d.categories}</h2>
        <ul className="space-y-6">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryFolder category={category} lang={lang} d={d} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  );
}
