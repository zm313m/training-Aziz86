import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Access } from "./access";
import type { Dictionary } from "./dictionary";
import type { Lang } from "./i18n";
import { photoSrc } from "./photo";
import type { Profile } from "./profile";
import { accessCookie, refreshCookie, sessionCookies, type Session } from "./session-cookies";
import { site } from "./site";
import { ask, call, SupabaseError } from "./supabase";

// Server only. Supabase keeps the emails and passwords, and checks them.

export type AuthFailure = keyof Dictionary["authErrors"];

/** The signed-in person. */
export type Account = {
  id: string;
  token: string;
  email: string;
  /** Their full name, or the email until they give one */
  name: string;
  /** The address of their photo */
  photo?: string;
  /** Missing until they fill it in, for accounts made before profiles or with a staff link */
  profile?: Profile;
  /** What there is of a profile that still misses something */
  started?: Partial<Profile>;
  /** What they may do on the admin page, if they are of the staff */
  access?: Access;
  /** How many requests wait for them as a direct manager. Missing for those who never got one. */
  approvals?: number;
  /** Approved requests of theirs that they have not opened yet */
  newDecisions: number;
  /** Answers to their questions that they have not opened yet */
  newAnswers: number;
};

type AccountRow = {
  id: string;
  photo: number | null;
  email: string;
  profile: { full_name: string; department: string; birth_date: string; phone: string; civil_id: string | null } | null;
  approvals: number | null;
  new_answers: number;
  new_decisions: number;
  open_questions: number | null;
  access: (Omit<Access, "canEditPrograms" | "openQuestions"> & { can_edit_programs: boolean }) | null;
};

/** The reason Supabase refused, in words the page has. Anything unexpected is thrown on. */
export function reasonOf(error: unknown): AuthFailure {
  if (!(error instanceof SupabaseError)) throw error;
  if (error.status === 429) return "tooMany";
  if (error.code === "user_already_exists" || error.code === "email_exists") return "accountExists";
  if (error.code === "weak_password") return "weakPassword";
  if (error.code === "email_not_confirmed") return "confirmEmail";
  if (error.code === "email_address_invalid" || error.code === "validation_failed") return "badEmail";
  if (error.status === 400) return "wrongLogin";
  throw error;
}

export const checkPassword = (email: string, password: string) =>
  ask<Session>("auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });

/** Makes an account. There is no session yet if Supabase wants the email confirmed first. */
export const makeAccount = (email: string, password: string) =>
  ask<Partial<Session>>("auth/v1/signup", { method: "POST", body: { email, password } });

/** Supabase sends a link to this email, if there is such an account. The link comes back to the page for a new password. */
export const sendResetLink = (email: string, lang: Lang) =>
  ask(`auth/v1/recover?${new URLSearchParams({ redirect_to: `${site}/${lang}/new-password` })}`, { method: "POST", body: { email } });

/** Uses the key of a link from the email, which works once. Undefined when it no longer works. */
export const openResetLink = (key: string) =>
  ask<Session>("auth/v1/verify", { method: "POST", body: { type: "recovery", token_hash: key } }).catch((error) => {
    if (error instanceof SupabaseError && error.status < 500 && error.status !== 429) return undefined;
    throw error;
  });

/** Changes the password and ends the account's other sessions. False when Supabase finds it too weak. */
export async function setPassword(token: string, password: string) {
  try {
    await ask("auth/v1/user", { method: "PUT", token, body: { password } });
  } catch (error) {
    if (error instanceof SupabaseError && error.code === "weak_password") return false;
    // They chose the password they already had, which is fine.
    if (!(error instanceof SupabaseError && error.code === "same_password")) throw error;
  }
  await ask("auth/v1/logout?scope=others", { method: "POST", token }).catch((error) => console.error("Could not end the other sessions", error));
  return true;
}

export async function startSession(session: Session) {
  const jar = await cookies();
  for (const cookie of sessionCookies(session)) jar.set(cookie);
}

/** Ends a token at Supabase. The cookies are removed even if Supabase does not answer. */
export const revoke = (token: string) => ask("auth/v1/logout?scope=local", { method: "POST", token }).catch(() => undefined);

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(accessCookie)?.value;
  jar.delete(accessCookie);
  jar.delete(refreshCookie);
  if (token) await revoke(token);
}

/** The signed-in account, or undefined. Checked with the database once per page. */
export const getAccount = cache(async (): Promise<Account | undefined> => {
  const token = (await cookies()).get(accessCookie)?.value;
  if (!token) return undefined;
  try {
    const row = await call<AccountRow | null>("my_account", {}, token);
    if (!row) return undefined;
    const { email, profile: p, access: a } = row;
    const known = p ? { fullName: p.full_name, department: p.department, birthDate: p.birth_date, phone: p.phone } : undefined;
    return {
      id: row.id,
      token,
      email,
      name: p?.full_name || a?.name || email,
      photo: photoSrc(row.photo),
      profile: known && p?.civil_id ? { ...known, civilId: p.civil_id } : undefined,
      started: known,
      approvals: row.approvals ?? undefined,
      newAnswers: row.new_answers,
      newDecisions: row.new_decisions ?? 0,
      access: a
        ? {
            id: a.id,
            name: a.name,
            role: a.role,
            categories: a.categories,
            canEditPrograms: a.can_edit_programs,
            openQuestions: row.open_questions ?? undefined,
          }
        : undefined,
    };
  } catch (error) {
    if (error instanceof SupabaseError && [401, 403].includes(error.status)) return undefined;
    throw error;
  }
});

/** For every page: sends visitors to the home page to sign in, and accounts without a profile to fill it in. */
export async function requireAccount(lang: Lang) {
  const account = (await getAccount()) ?? redirect(`/${lang}`);
  return { ...account, profile: account.profile ?? redirect(`/${lang}/profile`) };
}
