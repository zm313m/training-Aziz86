import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { HomeHero } from "@/components/HomeHero";
import { PrayerTimes, PrayerTimesLoading } from "@/components/PrayerTimes";
import { ProgramChooser } from "@/components/ProgramChooser";
import { SelectionBar } from "@/components/SelectionBar";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";

// Rendered on each visit, so the prayer times always belong to the current day.
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <>
      <HomeHero d={d} />
      <section aria-labelledby="choose-title" className="border-b border-line">
        <Container className="pt-8 sm:pt-10">
          <h2 id="choose-title" className="text-2xl font-bold sm:text-3xl">{d.chooseTitle}</h2>
          <p className="mt-1 mb-6 text-lg text-muted">{d.chooseText}</p>
          <ProgramChooser lang={lang} d={d} />
          <SelectionBar lang={lang} d={d} always />
        </Container>
      </section>
      <Suspense fallback={<PrayerTimesLoading />}>
        <PrayerTimes lang={lang} d={d} />
      </Suspense>
    </>
  );
}
