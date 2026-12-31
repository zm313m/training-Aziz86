import { call } from "./supabase";

// Server only. Visitors may ask for a new password and use a code. The rest is only for admins, which the database checks.

/** Someone who forgot their password, with what an admin needs to make sure who they are. */
export type PasswordReset = {
  userId: string;
  name: string;
  email: string;
  department?: string;
  phone?: string;
  civilId?: string;
  askedAt: Date;
  /** When their code stops working, if they have one that works */
  codeUntil?: Date;
};

export const saveResetRequest = (email: string) => call<void>("ask_password_reset", { p_email: email });

/** False when the code is wrong or no longer works. */
export const redeemCode = (email: string, code: string, password: string) =>
  call<boolean>("reset_password", { p_email: email, p_code: code, p_password: password });

export async function listResets(token: string): Promise<PasswordReset[]> {
  type Row = {
    user_id: string; asked_at: string; code_until: string | null; email: string;
    full_name: string | null; department: string | null; phone: string | null; civil_id: string | null;
  };
  return (await call<Row[]>("all_password_resets", {}, token)).map((row) => ({
    userId: row.user_id,
    name: row.full_name ?? row.email,
    email: row.email,
    department: row.department ?? undefined,
    phone: row.phone ?? undefined,
    civilId: row.civil_id ?? undefined,
    askedAt: new Date(row.asked_at),
    codeUntil: row.code_until ? new Date(row.code_until) : undefined,
  }));
}

/** The new code, or null when the request is gone. */
export const makeCode = (token: string, userId: string) => call<string | null>("give_reset_code", { p_user: userId }, token);
export const removeReset = (token: string, userId: string) => call<void>("remove_password_reset", { p_user: userId }, token);
