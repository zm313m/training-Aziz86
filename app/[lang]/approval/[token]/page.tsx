import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApprovalForm } from "@/components/ApprovalForm";
import { Container } from "@/components/Container";
import { DetailList } from "@/components/DetailList";
import { RequestedPrograms } from "@/components/RequestedPrograms";
import { StatusBadge } from "@/components/StatusBadge";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { nominationDetails } from "@/lib/nomination-details";
import { findByManagerToken } from "@/lib/storage";

type Props = { params: Promise<{ lang: string; token: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  // The address is private, so keep it out of search engines and referrers.
  return {
    title: isLang(lang) ? dictionaries[lang].managerApproval : undefined,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

export default async function ApprovalPage({ params }: Props) {
  const { lang, token } = await params;
  if (!isLang(lang)) notFound();
  const found = await findByManagerToken(token);
  if (!found) notFound();
  const { nomination, approval } = found;
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-10">
      <div className="max-w-3xl space-y-8">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold sm:text-4xl">{d.managerApproval}</h1>
          <StatusBadge status={approval ? "approved" : "review"} d={d} />
          <p className="text-lg text-muted">{approval ? d.managerDone : d.managerIntro}</p>
        </div>
        <section className="rounded-lg border-t-4 border-gold bg-mist p-5">
          <h2 className="mb-4 text-xl font-bold">{d.participant}</h2>
          <DetailList items={await nominationDetails(nomination, lang, d)} />
        </section>
        {approval ? (
          <section>
            <h2 className="mb-3 text-xl font-bold">{nomination.programs.length > 1 ? d.requestedPrograms : d.requestedProgram}</h2>
            <RequestedPrograms programs={nomination.programs} approved={approval.approved} lang={lang} d={d} />
          </section>
        ) : (
          <ApprovalForm managerToken={token} programs={nomination.programs} lang={lang} d={d} />
        )}
      </div>
    </Container>
  );
}
