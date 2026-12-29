import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { CopyLink } from "@/components/CopyLink";
import { PrintButton } from "@/components/PrintButton";
import { PrintSheet } from "@/components/PrintSheet";
import { ProgressSteps } from "@/components/ProgressSteps";
import { RequestedPrograms } from "@/components/RequestedPrograms";
import { SignedUpload } from "@/components/SignedUpload";
import { StatusBadge } from "@/components/StatusBadge";
import { dictionaries } from "@/lib/dictionary";
import { formatDate, isLang, kuwaitDay } from "@/lib/i18n";
import { nominationDetails } from "@/lib/nomination-details";
import { findByToken } from "@/lib/storage";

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
  const found = await findByToken(token);
  if (!found) notFound();

  const { nomination, approval, signed, canSign } = found;
  const d = dictionaries[lang];
  const step = signed ? 4 : canSign ? 2 : 1;

  return (
    <Container className="py-8 sm:py-10 print:max-w-none print:p-0">
      <div className="max-w-3xl space-y-8 print:max-w-none">
        <div className="space-y-5 print:hidden">
          <h1 className="text-3xl font-bold sm:text-4xl">{d.formTitle}</h1>
          <StatusBadge status={signed ? "received" : canSign ? "pending" : "review"} d={d} />
          <ProgressSteps steps={d.steps} current={step} label={d.stepsLabel} />
        </div>

        {!canSign && nomination.managerToken && (
          <section className="space-y-4 rounded-lg border-t-4 border-gold bg-mist p-5">
            <h2 className="text-xl font-bold">{d.sendToManager}</h2>
            <p>{d.sendToManagerText}</p>
            <CopyLink id="manager-link" label={d.managerLink} path={`/${lang}/approval/${nomination.managerToken}`} d={d} />
          </section>
        )}
        {!signed && (
          <section className="print:hidden">
            <p className="mb-3">{d.saveLink}</p>
            <CopyLink id="page-link" label={d.pageLink} path={`/${lang}/nomination/${token}`} d={d} />
          </section>
        )}

        {canSign ? (
          <>
            <div className="space-y-4 print:hidden">
              {approval && nomination.programs.length > 1 && (
                <p className="text-lg font-semibold">
                  {d.approvedCount
                    .replace("{n}", String(approval.approved.length))
                    .replace("{max}", String(nomination.programs.length))}
                </p>
              )}
              {!signed && <p>{d.printText}</p>}
              <PrintButton label={d.print} />
            </div>

            <PrintSheet
              programs={nomination.programs}
              approved={approval?.approved}
              details={await nominationDetails(nomination, lang, d)}
              lang={lang}
              d={d}
            />

        <section className="rounded-lg border-t-4 border-gold bg-mist p-5 print:hidden">
          {signed && (
            <div className="mb-6 border-b border-line pb-5">
              <p>{d.receivedOn}: <strong>{formatDate(kuwaitDay(new Date(signed.receivedAt)), lang)}</strong></p>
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
          <h2 className="mb-2 text-xl font-bold">{signed ? d.replaceTitle : d.uploadTitle}</h2>
          <SignedUpload token={token} d={d} />
        </section>
          </>
        ) : (
          <section>
            <h2 className="mb-3 text-xl font-bold">{nomination.programs.length > 1 ? d.requestedPrograms : d.requestedProgram}</h2>
            <RequestedPrograms programs={nomination.programs} lang={lang} d={d} />
          </section>
        )}
      </div>
    </Container>
  );
}
