import type { Text } from "./i18n";
import { call } from "./supabase";

// Server only. Each account gets only the approvals of its own requests.

export type Notice = { id: number; token: string; program: Text; startDate: string; decidedAt: Date; isNew: boolean };

/** The approvals of their requests. Reading them marks them as seen. */
export async function listNotices(token: string): Promise<Notice[]> {
  type Row = { id: number; token: string; title_ar: string; title_en: string; start_date: string; decided_at: string; is_new: boolean };
  return (await call<Row[]>("my_approvals_news", {}, token)).map((row) => ({
    id: row.id,
    token: row.token,
    program: { ar: row.title_ar, en: row.title_en },
    startDate: row.start_date,
    decidedAt: new Date(row.decided_at),
    isNew: row.is_new,
  }));
}
