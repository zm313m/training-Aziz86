"use server";

import { revalidatePath } from "next/cache";
import type { AccountResult } from "./account-actions";
import { getStaff } from "./admin-session";
import type { AdminTexts } from "./admin-texts";
import { parseEmail, parseReset } from "./profile";
import { makeCode, redeemCode, removeReset, saveResetRequest } from "./reset-store";
import { checkPassword, startSession } from "./session";

/** The answer is the same whether the account exists or not. */
export async function askReset(form: FormData): Promise<AccountResult> {
  const { email, errors } = parseEmail(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    await saveResetRequest(email);
    return { status: "ok" };
  } catch (error) {
    console.error("Could not save the request for a new password", error);
    return { status: "refused", reason: "failed" };
  }
}

/** Sets the new password, then signs them in with it. */
export async function resetPassword(form: FormData): Promise<AccountResult> {
  const { email, code, password, errors } = parseReset(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    if (!(await redeemCode(email, code, password))) return { status: "refused", reason: "wrongCode" };
  } catch (error) {
    console.error("Could not set the new password", error);
    return { status: "refused", reason: "failed" };
  }
  try {
    await startSession(await checkPassword(email, password));
  } catch (error) {
    // The new password is set all the same, and the code is used up.
    console.error("Could not sign in after the new password", error);
    return { status: "refused", reason: "passwordChanged" };
  }
  return { status: "ok" };
}

type Failed = { status: "failed"; reason: keyof AdminTexts["failures"] };
const isUser = (id: unknown): id is string => typeof id === "string" && /^[\da-f-]{36}$/.test(id);

/** Only for an admin, which the database checks. */
async function asAdmin<T>(userId: string, work: (token: string) => Promise<T>): Promise<{ status: "ok"; value: T } | Failed> {
  if (!isUser(userId)) return { status: "failed", reason: "failed" };
  try {
    const staff = await getStaff();
    if (!staff) return { status: "failed", reason: "signedOut" };
    const value = await work(staff.token);
    revalidatePath("/", "layout");
    return { status: "ok", value };
  } catch (error) {
    console.error("Could not change the request for a new password", error);
    return { status: "failed", reason: "failed" };
  }
}

export const giveCode = async (userId: string) => asAdmin(userId, (token) => makeCode(token, userId));
export const dismissReset = async (userId: string) => asAdmin(userId, (token) => removeReset(token, userId));
