import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryFolder } from "@/components/CategoryFolder";
import { Container } from "@/components/Container";
import { HomeHero } from "@/components/HomeHero";
import { LibraryLink } from "@/components/LibraryLink";
import { PrayerTimes, PrayerTimesLoading } from "@/components/PrayerTimes";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { categories } from "@/lib/programs";

// Rendered on each visit, so the prayer times always belong to the current day.
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = dictionaries[lang];

  return (
    <>
      <HomeHero d={d} />
      <Suspense fallback={<PrayerTimesLoading />}>
        <PrayerTimes lang={lang} d={d} />
      </Suspense>
      <Container className="py-10 sm:py-14">
        <h2 className="mb-6 text-2xl font-bold">{d.categories}</h2>
        <ul className="space-y-6">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryFolder category={category} lang={lang} d={d} />
            </li>
          ))}
        </ul>
        <LibraryLink d={d} />
      </Container>
    </>
  );
}
