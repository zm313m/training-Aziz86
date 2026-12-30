import { notFound } from "next/navigation";
import { AdminPage } from "@/components/admin/AdminPage";
import { QuestionCard } from "@/components/admin/QuestionCard";
import { isAdmin } from "@/lib/access";
import { requireStaff } from "@/lib/admin-session";
import { adminTexts } from "@/lib/admin-texts";
import { dictionaries } from "@/lib/dictionary";
import { isLang } from "@/lib/i18n";
import { listAllQuestions } from "@/lib/question-store";

export { adminMetadata as generateMetadata } from "@/lib/admin-metadata";

export default async function AdminQuestions({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { token, access } = await requireStaff(lang, isAdmin);
  const questions = await listAllQuestions(token);
  const d = dictionaries[lang];
  const t = adminTexts[lang];
  const waiting = questions.filter((q) => !q.answer);
  const answered = questions.filter((q) => q.answer);

  return (
    <AdminPage title={t.questions} access={access} lang={lang} d={d} t={t}>
      <div className="max-w-3xl space-y-10">
        <section>
          <h2 className="mb-3 text-2xl font-bold">{t.questionsWaiting} ({waiting.length})</h2>
          {waiting.length === 0 && <p className="rounded-lg bg-mist p-5">{t.noQuestions}</p>}
          <div className="space-y-4">{waiting.map((q) => <QuestionCard key={q.id} question={q} lang={lang} d={d} t={t} />)}</div>
        </section>
        {answered.length > 0 && (
          <section>
            <h2 className="mb-3 text-2xl font-bold">{t.questionsAnswered}</h2>
            <div className="space-y-4">{answered.map((q) => <QuestionCard key={q.id} question={q} lang={lang} d={d} t={t} />)}</div>
          </section>
        )}
      </div>
    </AdminPage>
  );
}
