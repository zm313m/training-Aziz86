import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { dictionaries } from "@/lib/dictionary";
import { formatDate, isLang, kuwaitDay } from "@/lib/i18n";
import { listNotices } from "@/lib/notice-store";
import { requireAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].notices } : {};
}

/** Where the bell leads: the decisions on the person's requests. */
export default async function NotificationsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token } = await requireAccount(lang);
  const notices = await listNotices(token);
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-10">
      <div className="max-w-3xl">
        <h1 className="mb-6 text-3xl font-bold sm:text-4xl">{d.notices}</h1>
        {notices.length === 0 && <p className="rounded-lg bg-mist p-5">{d.noNotices}</p>}
        <ul className="space-y-4">
          {notices.map((n) => (
            <li key={n.id} className={`rounded-lg border border-s-4 border-line bg-white p-4 sm:p-5 ${n.decision === "approved" ? "border-s-[#2f6b45]" : "border-s-danger"}`}>
              <p className="text-sm text-muted">
                {formatDate(kuwaitDay(n.decidedAt), lang)}
                {n.isNew && <strong className="ms-2 rounded bg-gold-dark px-2 py-0.5 text-white">{d.newNotice}</strong>}
              </p>
              <p className={`mt-1 font-semibold ${n.decision === "approved" ? "text-[#24543a]" : "text-danger"}`}>
                {n.decision === "approved" ? d.noticeApproved : d.noticeRejected}
              </p>
              <p className="text-lg font-bold wrap-anywhere">{n.program[lang]}</p>
              <p className="text-sm text-muted">{formatDate(n.startDate, lang)}</p>
              {n.reason && (
                <p className="mt-2 wrap-anywhere whitespace-pre-line">
                  <strong>{d.rejectionReason}:</strong> <bdi>{n.reason}</bdi>
                </p>
              )}
              <div className="mt-4">
                <ButtonLink href={`/${lang}/nomination/${n.token}`}>{d.openRequest}</ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
