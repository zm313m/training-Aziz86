import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/Container";
import { dictionaries } from "@/lib/dictionary";
import { formatDate, isLang, kuwaitDay } from "@/lib/i18n";
import { listMyQuestions } from "@/lib/question-store";
import { requireAccount } from "@/lib/session";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: dictionaries[lang].myQuestions } : {};
}

/** What the signed-in person asked the administration, with the answers. */
export default async function QuestionsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token } = await requireAccount(lang);
  const questions = await listMyQuestions(token);
  const d = dictionaries[lang];

  return (
    <Container className="py-8 sm:py-10">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold sm:text-4xl">{d.myQuestions}</h1>
        <p className="mt-2 mb-6 text-lg text-muted">{d.myQuestionsText}</p>
        {questions.length === 0 && <p className="rounded-lg bg-mist p-5">{d.noQuestions}</p>}
        <ul className="space-y-4">
          {questions.map((q) => (
            <li key={q.id} className="rounded-lg border border-line bg-white p-4 sm:p-5">
              <p className="text-sm text-muted">{formatDate(kuwaitDay(q.askedAt), lang)}</p>
              <p className="font-semibold wrap-anywhere whitespace-pre-line" dir="auto">{q.question}</p>
              {q.answer && q.answeredAt ? (
                <div className="mt-4 rounded-md border-s-4 border-gold bg-mist p-4">
                  <p className="text-sm text-muted">
                    {d.adminAnswer} | {formatDate(kuwaitDay(q.answeredAt), lang)}
                    {q.isNew && <strong className="ms-2 rounded bg-gold-dark px-2 py-0.5 text-white">{d.newAnswer}</strong>}
                  </p>
                  <p className="mt-1 wrap-anywhere whitespace-pre-line" dir="auto">{q.answer}</p>
                </div>
              ) : (
                <p className="mt-3 text-gold-dark">{d.waitingAnswer}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
