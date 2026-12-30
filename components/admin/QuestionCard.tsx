import { MessageForm } from "@/components/MessageForm";
import type { AdminTexts } from "@/lib/admin-texts";
import type { Dictionary } from "@/lib/dictionary";
import { formatDate, kuwaitDay, type Lang } from "@/lib/i18n";
import { answerQuestion } from "@/lib/question-actions";
import { maxAnswer } from "@/lib/question-limits";
import type { AskedQuestion } from "@/lib/question-store";

type Props = { question: AskedQuestion; lang: Lang; d: Dictionary; t: AdminTexts };

/** Someone's question, and its answer or the form for it. */
export function QuestionCard({ question: q, lang, d, t }: Props) {
  return (
    <article className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <h3 className="text-lg font-bold wrap-anywhere"><bdi>{q.name}</bdi></h3>
      <p className="text-sm text-muted wrap-anywhere">
        {[q.department, q.phone, q.email, formatDate(kuwaitDay(q.askedAt), lang)].filter(Boolean).map((part, i) => (
          <span key={i}>{i > 0 && " | "}<bdi>{part}</bdi></span>
        ))}
      </p>
      <p className="my-4 wrap-anywhere whitespace-pre-line" dir="auto">{q.question}</p>
      {q.answer && q.answeredAt ? (
        <div className="rounded-md border-s-4 border-gold bg-mist p-4">
          <p className="text-sm text-muted"><bdi>{q.answeredBy}</bdi> | {formatDate(kuwaitDay(q.answeredAt), lang)}</p>
          <p className="mt-1 wrap-anywhere whitespace-pre-line" dir="auto">{q.answer}</p>
        </div>
      ) : (
        <MessageForm name={`answer-${q.id}`} label={t.answer} submit={t.sendAnswer} sent={t.answerSent} longest={maxAnswer} send={answerQuestion.bind(null, q.id)} d={d} />
      )}
    </article>
  );
}
