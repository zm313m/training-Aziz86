"use server";

import type { AccountResult } from "./account-actions";
import { isLang, type Lang } from "./i18n";
import { parseEmail, parseNewPassword } from "./profile";
import { openResetLink, sendResetLink, setPassword, startSession } from "./session";
import type { Session } from "./session-cookies";
import { SupabaseError } from "./supabase";

/** Sends the link to the email of the account. The answer is the same when there is no such account. */
export async function askReset(lang: Lang, form: FormData): Promise<AccountResult> {
  if (!isLang(lang)) return { status: "refused", reason: "failed" };
  const { email, errors } = parseEmail(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    await sendResetLink(email, lang);
    return { status: "ok" };
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 429) return { status: "refused", reason: "tooMany" };
    console.error("Could not send the link for a new password", error);
    return { status: "refused", reason: "mailFailed" };
  }
}

const isSession = (link: unknown): link is Session => {
  const s = link as Partial<Session> | null;
  return typeof s?.access_token === "string" && typeof s.refresh_token === "string" && Number.isFinite(s.expires_in);
};

/**
 * Uses the link from the email to set the new password, then signs them in.
 * The link holds either a key that opens a session here, or a session Supabase has opened already.
 */
export async function chooseNewPassword(link: string | Session, form: FormData): Promise<AccountResult> {
  if (typeof link !== "string" && !isSession(link)) return { status: "refused", reason: "linkEnded" };
  const { password, errors } = parseNewPassword(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    const session = typeof link === "string" ? await openResetLink(link) : link;
    if (!session) return { status: "refused", reason: "linkEnded" };
    if (!(await setPassword(session.access_token, password))) return { status: "refused", reason: "weakNewPassword" };
    await startSession(session);
    return { status: "ok" };
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 429) return { status: "refused", reason: "tooMany" };
    // The session in the link has ended, or was never one.
    if (error instanceof SupabaseError && [401, 403].includes(error.status)) return { status: "refused", reason: "linkEnded" };
    console.error("Could not set the new password", error);
    return { status: "refused", reason: "failed" };
  }
}
