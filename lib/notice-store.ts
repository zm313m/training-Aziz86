import type { Text } from "./i18n";
import type { Decision } from "./request-store";
import { call } from "./supabase";

// Server only. Each account gets only the decisions on its own requests.

export type Notice = {
  id: number;
  token: string;
  program: Text;
  startDate: string;
  decision: Decision;
  reason?: string;
  decidedAt: Date;
  isNew: boolean;
};

/** The decisions on their requests. Reading them marks them as seen. */
export async function listNotices(token: string): Promise<Notice[]> {
  type Row = {
    id: number;
    token: string;
    decision: Decision;
    rejection_reason: string | null;
    title_ar: string;
    title_en: string;
    start_date: string;
    decided_at: string;
    is_new: boolean;
  };
  return (await call<Row[]>("my_decisions", {}, token)).map((row) => ({
    id: row.id,
    token: row.token,
    program: { ar: row.title_ar, en: row.title_en },
    startDate: row.start_date,
    decision: row.decision,
    reason: row.rejection_reason ?? undefined,
    decidedAt: new Date(row.decided_at),
    isNew: row.is_new,
  }));
}
