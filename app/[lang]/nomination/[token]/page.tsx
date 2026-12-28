import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { CopyLink } from "@/components/CopyLink";
import { PrintButton } from "@/components/PrintButton";
import { PrintSheet } from "@/components/PrintSheet";
import { SignedUpload } from "@/components/SignedUpload";
import { StatusBadge } from "@/components/StatusBadge";
import { dictionaries } from "@/lib/dictionary";
import { formatDate, isLang } from "@/lib/i18n";
import type { educationLevels } from "@/lib/nomination";
import { getProgram } from "@/lib/programs";
import { findByToken } from "@/lib/storage";

type Props = { params: Promise<{ lang: string; token: string }> };

export const dynamic = "force-dynamic";

/** The calendar day in Kuwait, as YYYY-MM-DD. */
const kuwaitDay = (iso: string) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kuwait" }).format(new Date(iso));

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
  const place = found && getProgram(found.nomination.categoryId, found.nomination.programId);
  if (!found || !place) notFound();

  const { nomination: n, signed } = found;
  const { category, program } = place;
  const d = dictionaries[lang];

  const details: [string, string][] = [
    [d.reference, n.reference],
    [d.start, formatDate(program.start, lang)],
    [d.fullName, n.fullName],
    [d.employeeNo, n.employeeNo],
    [d.jobTitle, n.jobTitle],
    [d.education, d.educationOptions[n.education as (typeof educationLevels)[number]]],
    [d.entity, n.entity],
    [d.department, n.department],
    [d.mobile, n.mobile],
    [d.email, n.email],
  ];
  if (n.reason) details.push([d.reason, n.reason]);

  return (
    <Container className="py-8 sm:py-10 print:max-w-none print:p-0">
      <div className="max-w-3xl space-y-8">
        <div className="space-y-5 print:hidden">
          <h1 className="text-3xl font-bold sm:text-4xl">{signed ? d.formTitle : d.signedTitle}</h1>
          <StatusBadge status={signed ? "received" : "pending"} d={d} />
          {!signed && (
            <>
              <ol className="list-decimal space-y-1 ps-6 text-lg marker:font-bold marker:text-gold-dark">
                {d.steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <div>
                <p className="mb-3">{d.saveLink}</p>
                <CopyLink d={d} />
              </div>
            </>
          )}
          <PrintButton label={d.print} />
        </div>

        <PrintSheet
          categoryTitle={category.title[lang]}
          programTitle={program.title[lang]}
          details={details}
          d={d}
        />

        <section className="rounded-lg border-t-4 border-gold bg-mist p-5 print:hidden">
          {signed && (
            <div className="mb-6 border-b border-line pb-5">
              <p>{d.receivedOn}: <strong>{formatDate(kuwaitDay(signed.receivedAt), lang)}</strong></p>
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
      </div>
    </Container>
  );
}
