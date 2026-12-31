import { notFound } from "next/navigation";
import { ParticipantSheet } from "@/components/admin/ParticipantSheet";
import { RequestGroup } from "@/components/admin/RequestGroup";
import { BackLink } from "@/components/BackLink";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { PrintButton } from "@/components/PrintButton";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { openProgram } from "@/lib/open-program";

export { requestsMetadata as generateMetadata } from "@/lib/admin-metadata";

/** One program: the list of those chosen for it, ready to print, and the requests still open. */
export default async function ProgramRequestsPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { program, people } = await openProgram(lang, id);
  const at = (status: (typeof people)[number]["status"]) => people.filter((p) => p.status === status);
  const chosen = at("approved");
  const d = dictionaries[lang];
  const t = adminTexts[lang];

  return (
    <Container className="py-8 sm:py-10 print:max-w-none print:p-0">
      <div className="mb-6 space-y-6 print:hidden">
        <BackLink href={`/${lang}/requests`}>{t.allRequests}</BackLink>
        <h1 className="text-3xl font-bold sm:text-4xl">{program.title[lang]}</h1>
        <RequestGroup title={t.review} people={at("review")} lang={lang} />
        {chosen.length > 0 && (
          <div className="flex flex-wrap gap-3">
            <PrintButton label={t.printList} />
            <ButtonLink href={`/${lang}/requests/${program.id}/attendance`}>{t.attendanceSheet}</ButtonLink>
          </div>
        )}
      </div>
      <ParticipantSheet program={program} people={chosen} lang={lang} d={d} t={t} />
      <div className="mt-10 space-y-8 print:hidden">
        <RequestGroup title={t.pending} people={at("pending")} lang={lang} />
        <RequestGroup title={t.rejected} people={at("rejected")} lang={lang} />
      </div>
    </Container>
  );
}
