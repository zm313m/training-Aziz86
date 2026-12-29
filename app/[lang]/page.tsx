import { notFound } from "next/navigation";
import { AccountBox } from "@/components/AccountBox";
import { CategoryGrid } from "@/components/CategoryGrid";
import { Container } from "@/components/Container";
import { EmployeeBox } from "@/components/EmployeeBox";
import { HomeHero } from "@/components/HomeHero";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { accountsReady } from "@/lib/account-store";
import { getEmployee } from "@/lib/session";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <>
      <HomeHero d={d} />
      <Container className="py-8 sm:py-10">
        <div className="mb-10 sm:mb-12">
          {accountsReady ? (
            <AccountBox employee={await getEmployee()} lang={lang} d={d} />
          ) : (
            <EmployeeBox lang={lang} d={d} />
          )}
        </div>
        <section id="categories" aria-labelledby="choose-title">
          <h2 id="choose-title" className="text-2xl font-bold sm:text-3xl">{d.chooseTitle}</h2>
          <p className="mt-1 mb-6 text-lg text-muted">{d.chooseText}</p>
          <CategoryGrid lang={lang} d={d} />
        </section>
      </Container>
    </>
  );
}
