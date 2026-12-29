import { notFound } from "next/navigation";
import { AccountBox } from "@/components/AccountBox";
import { ChoiceNote } from "@/components/ChoiceNote";
import { Container } from "@/components/Container";
import { HomeHero } from "@/components/HomeHero";
import { ProgramChooser } from "@/components/ProgramChooser";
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
      <Container className="py-8 sm:py-10">
        <AccountBox employee={await getEmployee()} lang={lang} d={d} />
        <section aria-labelledby="choose-title" className="mt-10 sm:mt-12">
          <h2 id="choose-title" className="text-2xl font-bold sm:text-3xl">{d.chooseTitle}</h2>
          <p className="mt-1 mb-6 text-lg text-muted">{d.chooseText}</p>
          <ProgramChooser lang={lang} d={d} />
          <ChoiceNote lang={lang} d={d} />
        </section>
      </Container>
    </>
  );
}
