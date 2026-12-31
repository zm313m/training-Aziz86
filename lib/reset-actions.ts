"use server";

import type { AccountResult } from "./account-actions";
import { parseEmail, parseNewPassword } from "./profile";
import { openResetLink, sendResetLink, setPassword, startSession } from "./session";
import { SupabaseError } from "./supabase";

/** Sends the link to the email of the account. The answer is the same when there is no such account. */
export async function askReset(form: FormData): Promise<AccountResult> {
  const { email, errors } = parseEmail(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    await sendResetLink(email);
    return { status: "ok" };
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 429) return { status: "refused", reason: "tooMany" };
    console.error("Could not send the link for a new password", error);
    return { status: "refused", reason: "mailFailed" };
  }
}

/** Uses the link from the email to set the new password, then signs them in. */
export async function chooseNewPassword(token: string, form: FormData): Promise<AccountResult> {
  if (typeof token !== "string") return { status: "refused", reason: "linkEnded" };
  const { password, errors } = parseNewPassword(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    const session = await openResetLink(token);
    if (!session) return { status: "refused", reason: "linkEnded" };
    if (!(await setPassword(session.access_token, password))) return { status: "refused", reason: "weakNewPassword" };
    await startSession(session);
    return { status: "ok" };
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 429) return { status: "refused", reason: "tooMany" };
    console.error("Could not set the new password", error);
    return { status: "refused", reason: "failed" };
  }
}
