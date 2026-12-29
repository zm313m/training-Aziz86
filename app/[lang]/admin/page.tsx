import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { CategoryStats } from "@/components/admin/CategoryStats";
import { RequestList } from "@/components/admin/RequestList";
import { StatTiles } from "@/components/admin/StatTiles";
import { addCounts } from "@/lib/admin-counts";
import { noFilters } from "@/lib/admin-filters";
import { requireAdmin } from "@/lib/admin-session";
import { countRequests, listRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function AdminHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const token = await requireAdmin(lang);
  const [first, counts, programs] = await Promise.all([listRequests(token, noFilters), countRequests(token), getPrograms()]);
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <AdminPage title={t.title} lang={lang} d={d} t={t}>
      <section aria-labelledby="statistics">
        <h2 id="statistics" className="mb-4 text-2xl font-bold">{t.statistics}</h2>
        <StatTiles counts={addCounts(counts.values())} t={t} />
        <h3 className="mt-8 text-xl font-bold">{t.byCategory}</h3>
        <p className="mb-3 text-muted">{t.showPrograms}</p>
        <CategoryStats programs={programs} counts={counts} lang={lang} t={t} />
      </section>
      <section aria-labelledby="requests" className="mt-12">
        <h2 id="requests" className="mb-4 text-2xl font-bold">{t.requests}</h2>
        <RequestList first={first} lang={lang} d={d} t={t} />
      </section>
    </AdminPage>
  );
}
