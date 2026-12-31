import { notFound } from "next/navigation";
import { ProgramRequests } from "@/components/admin/ProgramRequests";
import { RequestList } from "@/components/admin/RequestList";
import { WaitingRequests } from "@/components/admin/WaitingRequests";
import { Container } from "@/components/Container";
import { canDistribute, looksAfter } from "@/lib/access";
import { addCounts } from "@/lib/admin-counts";
import { noFilters } from "@/lib/admin-filters";
import { requireStaff } from "@/lib/admin-session";
import { countRequests, listRequests } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { getPrograms } from "@/lib/program-store";
import { listStaff } from "@/lib/staff-store";

export { requestsMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ done?: string | string[] }> };

/** What waits for this person's decision, then the programs that have requests. Choosing one shows its people. */
export default async function RequestsPage({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang);
  const [waiting, first, counts, all, staff, { done }] = await Promise.all([
    listRequests(token, { ...noFilters, status: "review" }),
    listRequests(token, noFilters),
    countRequests(token),
    getPrograms(),
    canDistribute(access) ? listStaff(token) : [],
    searchParams,
  ]);
  const programs = all
    .filter((p) => looksAfter(access, p))
    .map((program) => ({ program, counts: addCounts([counts.get(program.id)]) }))
    .filter((p) => p.counts.total > 0);
  // An employee sees only their own programs, so there is no need to say whose they are.
  const names = canDistribute(access) ? new Map(staff.map((s) => [s.id, s.name])) : undefined;
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-3xl font-bold sm:text-4xl">{t.requests}</h1>
      <p className="mt-2 mb-6 text-lg text-muted">{t.requestsText[access.role]}</p>
      {done === "deleted" && (
        <p role="status" className="mb-6 rounded-lg border border-line border-s-4 border-s-gold bg-white p-4 font-semibold">{t.requestDeleted}</p>
      )}
      <WaitingRequests waiting={waiting} showStaff={Boolean(names)} lang={lang} d={d} t={t} />
      <h2 className="text-2xl font-bold">{t.programLists}</h2>
      <p className="mb-3 text-muted">{t.programListsText}</p>
      {programs.length > 0 ? (
        <ul className="space-y-3">
          {programs.map((p) => <li key={p.program.id}><ProgramRequests {...p} inCharge={names && ((p.program.staffId && names.get(p.program.staffId)) || t.nobody)} lang={lang} t={t} /></li>)}
        </ul>
      ) : (
        <p className="rounded-lg bg-mist p-5 text-lg">{t.noRequests}</p>
      )}
      <details id="search" className="mt-10 border-t border-line pt-4">
        <summary className="cursor-pointer py-2 text-lg font-bold">{t.searchRequests}</summary>
        <div className="mt-3"><RequestList first={first} staff={staff} lang={lang} d={d} t={t} /></div>
      </details>
    </Container>
  );
}
