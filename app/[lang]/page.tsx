import { notFound } from "next/navigation";
import { CategoryFolder } from "@/components/CategoryFolder";
import { Container } from "@/components/Container";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { categories } from "@/lib/programs";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <>
      <section className="bg-charcoal text-white">
        <Container className="py-12 sm:py-16">
          <h1 className="text-4xl font-bold sm:text-5xl">{d.siteTitle}</h1>
          <p className="mt-2 text-xl font-semibold text-gold sm:text-2xl">{d.season}</p>
          <p className="mt-5 max-w-xl text-lg text-white/90">{d.heroText}</p>
        </Container>
      </section>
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
