import { call } from "./supabase";

// Server only. The database gives each account its own questions, and all of them to admins.

type Row = { id: number; question: string; asked_at: string; answer: string | null; answered_at: string | null };
export type Question = { id: number; question: string; askedAt: Date; answer?: string; answeredAt?: Date };
/** What an admin also sees: who asked, and who answered */
export type AskedQuestion = Question & { name: string; department?: string; phone?: string; email: string; answeredBy?: string };

const toQuestion = (row: Row): Question => ({
  id: row.id,
  question: row.question,
  askedAt: new Date(row.asked_at),
  answer: row.answer ?? undefined,
  answeredAt: row.answered_at ? new Date(row.answered_at) : undefined,
});

/** False when too many of theirs still wait. */
export const saveQuestion = (token: string, question: string) => call<boolean>("ask_question", { p_question: question }, token);

/** Their own questions. Reading them marks the answers as seen. */
export async function listMyQuestions(token: string): Promise<(Question & { isNew: boolean })[]> {
  const rows = await call<(Row & { is_new: boolean })[]>("my_questions", {}, token);
  return rows.map((row) => ({ ...toQuestion(row), isNew: row.is_new }));
}

export async function listAllQuestions(token: string): Promise<AskedQuestion[]> {
  type Full = Row & { full_name: string | null; department: string | null; phone: string | null; email: string; answered_by: string | null };
  return (await call<Full[]>("all_questions", {}, token)).map((row) => ({
    ...toQuestion(row),
    name: row.full_name ?? row.email,
    department: row.department ?? undefined,
    phone: row.phone ?? undefined,
    email: row.email,
    answeredBy: row.answered_by ?? undefined,
  }));
}

/** False when it has an answer already. */
export const saveAnswer = (token: string, id: number, answer: string) =>
  call<boolean>("answer_question", { p_id: id, p_answer: answer }, token);
