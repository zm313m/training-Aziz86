import { notFound } from "next/navigation";
import { RemoveRequest } from "@/components/admin/RemoveRequest";
import { ApprovalForm } from "@/components/ApprovalForm";
import { BackLink } from "@/components/BackLink";
import { buttonClass } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { DetailList } from "@/components/DetailList";
import { RejectionNote } from "@/components/RejectionNote";
import { RequestedProgram } from "@/components/RequestedProgram";
import { StatusBadge } from "@/components/StatusBadge";
import { isAdmin } from "@/lib/access";
import { decideAsAdmin } from "@/lib/admin-actions";
import { requireStaff } from "@/lib/admin-session";
import { findRequest } from "@/lib/admin-store";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { nominationDetails } from "@/lib/nomination-details";
import { summarise } from "@/lib/programs";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function AdminRequest({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { lang, id } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang);
  const found = await findRequest(token, id);
  if (!found) notFound();
  const { program, decision, rejectionReason, signedAt } = found;
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const handling: [string, string][] = [[t.inCharge, found.staffName ?? t.nobody]];
  if (found.managerName) handling.push([t.directManager, found.managerName]);
  if (decision) handling.push([t.decidedBy, found.decidedBy ?? t.directManager]);
  if (decision) handling.push([t.decisionMail, found.mailed ? t.mailSent : t.mailNotSent]);

  return (
    <Container className="py-8 sm:py-10">
      <BackLink href={`/${lang}/requests/${program.id}`}>{program.title[lang]}</BackLink>
      <h1 className="mt-4 mb-6 text-3xl font-bold sm:text-4xl">{t.request}</h1>
      <div className="max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center gap-4">
          <StatusBadge status={decision ?? (signedAt ? "review" : "pending")} d={d} />
          {signedAt && (
            <a href={`/api/admin/requests/${id}/signed`} target="_blank" rel="noreferrer" className={buttonClass}>
              {t.signedForm}
            </a>
          )}
        </div>
        <DetailList items={handling} />
        <section className="rounded-lg border-t-4 border-gold bg-mist p-5">
          <h2 className="mb-4 text-xl font-bold">{d.participant}</h2>
          <DetailList items={nominationDetails(found, lang, d)} />
        </section>
        {rejectionReason && <RejectionNote reason={rejectionReason} d={d} />}
        {decision || !signedAt ? (
          <section>
            <h2 className="mb-3 text-xl font-bold">{d.requestedProgram}</h2>
            <RequestedProgram program={program} decision={decision} lang={lang} d={d} />
            {!decision && <p className="mt-4 rounded-lg bg-mist p-5">{t.waitForForm}</p>}
          </section>
        ) : (
          <>
            <p className="text-lg text-muted">{t.decideIntro}</p>
            <ApprovalForm save={decideAsAdmin.bind(null, id)} program={summarise(program)} lang={lang} d={d} />
          </>
        )}
        {isAdmin(access) && <RemoveRequest id={id} lang={lang} d={d} t={t} />}
      </div>
    </Container>
  );
}
