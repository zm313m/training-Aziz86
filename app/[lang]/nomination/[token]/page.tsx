import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { CopyLink } from "@/components/CopyLink";
import { PageQr } from "@/components/PageQr";
import { PrintButton } from "@/components/PrintButton";
import { PrintSheet } from "@/components/PrintSheet";
import { ProgressSteps } from "@/components/ProgressSteps";
import { RejectionNote } from "@/components/RejectionNote";
import { RequestedProgram } from "@/components/RequestedProgram";
import { SignedUpload } from "@/components/SignedUpload";
import { StatusBadge } from "@/components/StatusBadge";
import { dictionaries } from "@/lib/dictionary";
import { formatDate, isLang, kuwaitDay } from "@/lib/i18n";
import { nominationDetails } from "@/lib/nomination-details";
import { findByToken, takesSignedForm } from "@/lib/request-store";
import { requireAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string; token: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  // The address is private, so keep it out of search engines and referrers.
  return {
    title: isLang(lang) ? dictionaries[lang].formTitle : undefined,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function NominationPage({ params }: Props) {
  const { lang, token } = await params;
  if (!isLang(lang)) notFound();
  await requireAccount(lang);
  const found = await findByToken(token);
  if (!found) notFound();

  const { program, decision, rejectionReason, signedAt } = found;
  const d = dictionaries[lang];
  const step = decision ? 4 : signedAt ? 3 : 1;
  const canUpload = takesSignedForm(found);

  return (
    <Container className="py-8 sm:py-10 print:max-w-none print:p-0">
      <div className="max-w-3xl space-y-8 print:max-w-none">
        <div className="space-y-5 print:hidden">
          <h1 className="text-3xl font-bold sm:text-4xl">{d.formTitle}</h1>
          <StatusBadge status={decision ?? (signedAt ? "review" : "pending")} d={d} />
          {(signedAt || !decision) && !rejectionReason && <ProgressSteps steps={d.steps} current={step} label={d.stepsLabel} />}
        </div>

        {rejectionReason && (
          <>
            <RejectionNote reason={rejectionReason} d={d} />
            <div>
              <p className="mb-3">{d.rejectedNext}</p>
              <ButtonLink href={`/${lang}#categories`}>{d.chooseAnother}</ButtonLink>
            </div>
          </>
        )}
        {!decision && (
          <section className="space-y-4 rounded-lg border-t-4 border-gold bg-mist p-5 print:hidden">
            <h2 className="text-xl font-bold">{found.managerToken ? d.sendToManager : signedAt ? d.requestSent : d.signFirst}</h2>
            <p>{found.managerToken ? d.sendToManagerText : signedAt ? d.requestSentText : d.signFirstText}</p>
            {found.managerToken && (
              <CopyLink id="manager-link" label={d.managerLink} path={`/${lang}/approval/${found.managerToken}`} d={d} />
            )}
          </section>
        )}
        {decision === "approved" && signedAt && (
          <p className="rounded-lg border-t-4 border-[#2f6b45] bg-mist p-5 text-xl font-bold print:hidden">{d.requestApproved}</p>
        )}
        {canUpload && (
          <section className="print:hidden">
            <PageQr path={`/${lang}/nomination/${token}`} fileName={found.reference} d={d} />
          </section>
        )}

        {decision !== "rejected" ? (
          <>
            <div className="space-y-4 print:hidden">
              {decision && !signedAt && <p>{d.printText}</p>}
              <PrintButton label={d.print} />
            </div>

            <PrintSheet
              program={program}
              decision={decision}
              details={await nominationDetails(found, lang, d)}
              lang={lang}
              d={d}
            />

            <section className="rounded-lg border-t-4 border-gold bg-mist p-5 print:hidden">
              {signedAt && (
                <div className={canUpload ? "mb-6 border-b border-line pb-5" : undefined}>
                  <p>{d.receivedOn}: <strong>{formatDate(kuwaitDay(signedAt), lang)}</strong></p>
                  <a
                    href={`/api/nominations/${token}/signed`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block py-2 font-semibold text-gold-dark underline underline-offset-4"
                  >
                    {d.viewSigned}
                  </a>
                </div>
              )}
              {canUpload && (
                <>
                  <h2 className="mb-2 text-xl font-bold">{signedAt ? d.replaceTitle : d.uploadTitle}</h2>
                  <SignedUpload token={token} d={d} />
                </>
              )}
            </section>
          </>
        ) : (
          <section>
            <h2 className="mb-3 text-xl font-bold">{d.requestedProgram}</h2>
            <RequestedProgram program={program} decision={decision} lang={lang} d={d} />
          </section>
        )}
      </div>
    </Container>
  );
}
