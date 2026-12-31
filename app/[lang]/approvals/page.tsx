import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequestRow } from "@/components/admin/RequestRow";
import { Container } from "@/components/Container";
import { listApprovals } from "@/lib/approval-store";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { requireAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].approvals } : {};
}

/** The requests that name the signed-in person as their direct manager. */
export default async function ApprovalsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token } = await requireAccount(lang);
  const requests = await listApprovals(token);
  const d = dictionaries[lang];
  const waiting = (status: string) => status === "review" || status === "pending";
  const groups = [
    { title: d.waitingForMe, items: requests.filter((r) => waiting(r.status)), none: d.noneWaiting },
    { title: d.decidedByMe, items: requests.filter((r) => !waiting(r.status)) },
  ];

  return (
    <Container className="space-y-10 py-8 sm:py-10">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{d.approvals}</h1>
        <p className="mt-2 text-lg text-muted">{d.approvalsText}</p>
      </div>
      {groups.filter((group) => group.items.length > 0 || group.none).map(({ title, items, none }) => (
        <section key={title}>
          <h2 className="mb-3 text-2xl font-bold">{title} ({items.length})</h2>
          {items.length > 0 ? (
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
              {items.map((request) => (
                <RequestRow key={request.id} request={request} photo={request.photo ?? null} href={`/${lang}/approvals/${request.id}`} lang={lang} d={d} />
              ))}
            </ul>
          ) : (
            <p className="rounded-lg bg-mist p-5">{none}</p>
          )}
        </section>
      ))}
    </Container>
  );
}
