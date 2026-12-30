import Link from "next/link";
import type { Dictionary } from "@/lib/dictionary";
import { faq } from "@/lib/faq";
import type { Lang } from "@/lib/i18n";
import { askQuestion } from "@/lib/question-actions";
import { maxQuestion } from "@/lib/question-limits";
import { Container } from "./Container";
import { MessageForm } from "./MessageForm";

type Props = { /** Signed in, with a complete profile */ canAsk: boolean; lang: Lang; d: Dictionary };

const summaryClass = "min-h-11 cursor-pointer py-2.5 marker:text-gold-dark hover:text-gold-dark";

/** Help at the bottom of every page: ready answers first, then a question to the administration. */
export function HelpSection({ canAsk, lang, d }: Props) {
  return (
    <aside id="help" aria-label={d.help} className="mt-auto border-t border-line bg-white print:hidden">
      <Container className="py-3">
        <details>
          <summary className={`${summaryClass} text-lg font-bold`}>{d.help}</summary>
          <div className="grid items-start gap-8 pt-3 pb-6 lg:grid-cols-2">
            <section>
              <h2 className="mb-2 text-xl font-bold">{d.faqTitle}</h2>
              <div className="divide-y divide-line rounded-lg border border-line px-4">
                {faq.map(({ question, answer }) => (
                  <details key={question.en}>
                    <summary className={`${summaryClass} font-semibold`}>{question[lang]}</summary>
                    <p className="pb-4 text-muted">{answer[lang]}</p>
                  </details>
                ))}
              </div>
            </section>
            <section className="rounded-lg border-t-4 border-gold bg-mist p-5">
              <h2 className="text-xl font-bold">{d.askTitle}</h2>
              <p className="mt-1 mb-4 text-muted">{canAsk ? d.askText : d.askSignIn}</p>
              {canAsk && (
                <>
                  <MessageForm name="question" label={d.yourQuestion} submit={d.sendQuestion} sent={d.questionSent} longest={maxQuestion} send={askQuestion} d={d} />
                  <Link href={`/${lang}/questions`} prefetch={false} className="mt-3 inline-flex min-h-11 items-center font-semibold text-gold-dark underline underline-offset-4">
                    {d.myQuestions}
                  </Link>
                </>
              )}
            </section>
          </div>
        </details>
      </Container>
    </aside>
  );
}
