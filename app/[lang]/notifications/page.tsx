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

/** Where the bell leads: the person's approved requests. */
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
            <li key={n.id} className="rounded-lg border border-s-4 border-line border-s-[#2f6b45] bg-white p-4 sm:p-5">
              <p className="text-sm text-muted">
                {formatDate(kuwaitDay(n.decidedAt), lang)}
                {n.isNew && <strong className="ms-2 rounded bg-gold-dark px-2 py-0.5 text-white">{d.newNotice}</strong>}
              </p>
              <p className="mt-1 font-semibold text-[#24543a]">{d.noticeApproved}</p>
              <p className="text-lg font-bold wrap-anywhere">{n.program[lang]}</p>
              <p className="mb-4 text-sm text-muted">{formatDate(n.startDate, lang)}</p>
              <ButtonLink href={`/${lang}/nomination/${n.token}`}>{d.openRequest}</ButtonLink>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
