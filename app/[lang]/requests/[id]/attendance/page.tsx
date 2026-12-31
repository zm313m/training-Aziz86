import { notFound } from "next/navigation";
import { AttendanceSheet } from "@/components/admin/AttendanceSheet";
import { EntityChoice } from "@/components/admin/EntityChoice";
import { BackLink } from "@/components/BackLink";
import { Container } from "@/components/Container";
import { PrintButton } from "@/components/PrintButton";
import { adminTexts } from "@/lib/admin-texts";
import { entitiesOf, inOrder } from "@/lib/attendance";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { openProgram } from "@/lib/open-program";

export { requestsMetadata as generateMetadata } from "@/lib/admin-metadata";

type Props = { params: Promise<{ lang: string; id: string }>; searchParams: Promise<{ entity?: string | string[] }> };

/** The attendance sheet of those approved for a program, for every entity or for one. */
export default async function AttendancePage({ params, searchParams }: Props) {
  const [{ lang, id }, { entity }] = await Promise.all([params, searchParams]);
  if (!isLang(lang)) notFound();
  const { program, people } = await openProgram(lang, id);
  const approved = inOrder(people.filter((p) => p.status === "approved"));
  const entities = entitiesOf(approved);
  const chosen = entities.find((name) => name === entity);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const list = `/${lang}/requests/${program.id}`;

  return (
    <Container className="py-8 sm:py-10 print:max-w-none print:p-0">
      <div className="mb-6 space-y-6 print:hidden">
        <BackLink href={list}>{program.title[lang]}</BackLink>
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">{t.attendanceSheet}</h1>
          {approved.length > 0 && <p className="mt-2 text-lg text-muted">{t.attendanceText}</p>}
        </div>
        {entities.length > 1 && (
          <EntityChoice path={`${list}/attendance`} entities={entities} chosen={chosen} label={d.entity} all={t.allEntities} />
        )}
        {approved.length > 0 && <PrintButton label={t.printAttendance} />}
      </div>
      {approved.length > 0 ? (
        <AttendanceSheet program={program} people={chosen ? approved.filter((p) => p.entity === chosen) : approved} lang={lang} d={d} t={t} />
      ) : (
        <p className="rounded-lg bg-mist p-5 text-lg">{t.noParticipants}</p>
      )}
    </Container>
  );
}
