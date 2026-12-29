import { notFound } from "next/navigation";
import { AccountBox } from "@/components/AccountBox";
import { Container } from "@/components/Container";
import { HomeHero } from "@/components/HomeHero";
import { ProgramChooser } from "@/components/ProgramChooser";
import { SelectionBar } from "@/components/SelectionBar";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getEmployee } from "@/lib/session";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <>
      <HomeHero d={d} />
      <Container className="pt-8 sm:pt-10">
        <AccountBox employee={await getEmployee()} lang={lang} d={d} />
        <section aria-labelledby="choose-title" className="mt-10 sm:mt-12">
          <h2 id="choose-title" className="text-2xl font-bold sm:text-3xl">{d.chooseTitle}</h2>
          <p className="mt-1 mb-6 text-lg text-muted">{d.chooseText}</p>
          <ProgramChooser lang={lang} d={d} />
          <SelectionBar lang={lang} d={d} always />
        </section>
      </Container>
    </>
  );
}
