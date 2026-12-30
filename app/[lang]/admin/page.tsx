import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { CategoryStats } from "@/components/admin/CategoryStats";
import { MyPrograms } from "@/components/admin/MyPrograms";
import { RequestList } from "@/components/admin/RequestList";
import { StatTiles } from "@/components/admin/StatTiles";
import { canDistribute, inCategories, isAdmin, looksAfter } from "@/lib/access";
import { addCounts } from "@/lib/admin-counts";
import { noFilters } from "@/lib/admin-filters";
import { requireStaff } from "@/lib/admin-session";
import { countRequests, listRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";
import { listStaff } from "@/lib/staff-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ done?: string | string[] }> };

export default async function AdminHome({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang);
  const [first, counts, all, staff, { done }] = await Promise.all([
    listRequests(token, noFilters),
    countRequests(token),
    getPrograms(),
    canDistribute(access) ? listStaff(token) : [],
    searchParams,
  ]);
  const programs = all.filter((p) => looksAfter(access, p));
  const waiting = programs.filter((p) => !p.staffId && canDistribute(access) && inCategories(access, p.category)).length;
  // An admin sees totals of everything. Everyone else gets a page of their own, with their programs first.
  const own = !isAdmin(access);
  const names = new Map(staff.map((s) => [s.id, s.name]));
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <AdminPage title={own ? `${t.welcome} ${access.name}` : t.title} access={access} lang={lang} d={d} t={t}>
      {done === "deleted" && (
        <p role="status" className="mb-8 rounded-lg border border-line border-s-4 border-s-gold bg-white p-4 font-semibold">{t.requestDeleted}</p>
      )}
      {programs.length === 0 && <p className="mb-8 rounded-lg bg-mist p-5 text-lg">{t.noPrograms}</p>}
      {waiting > 0 && (
        <p className="mb-8 flex flex-wrap items-center justify-between gap-x-4 rounded-lg border border-line border-s-4 border-s-gold bg-white px-4 py-2 font-semibold">
          <span>{t.withoutStaff} {waiting}</span>
          <Link href={`/${lang}/admin/distribution?staff=none`} className="inline-flex min-h-11 items-center text-gold-dark underline underline-offset-4">
            {t.distributeNow}
          </Link>
        </p>
      )}
      {own && (
        <>
          <MyPrograms title={t.myPrograms} programs={programs.filter((p) => p.staffId === access.id)} counts={counts} lang={lang} d={d} t={t} />
          <MyPrograms
            title={t.sectionPrograms}
            programs={programs.filter((p) => p.staffId !== access.id)}
            counts={counts}
            names={names}
            lang={lang}
            d={d}
            t={t}
          />
        </>
      )}
      <section aria-labelledby="statistics">
        <h2 id="statistics" className="mb-4 text-2xl font-bold">{t.statistics}</h2>
        <StatTiles counts={addCounts(counts.values())} t={t} />
        {!own && (
          <>
            <h3 className="mt-8 text-xl font-bold">{t.byCategory}</h3>
            <p className="mb-3 text-muted">{t.showPrograms}</p>
            <CategoryStats programs={programs} counts={counts} lang={lang} t={t} />
          </>
        )}
      </section>
      <section aria-labelledby="requests" className="mt-12">
        <h2 id="requests" className="mb-4 text-2xl font-bold">{t.requests}</h2>
        <RequestList first={first} staff={staff} lang={lang} d={d} t={t} />
      </section>
    </AdminPage>
  );
}
