"use server";

import { addAccount, findLogin, recordLogin, updateAccount } from "./account-store";
import { cleanCivilId, parseEmployee, parsePassword, type ErrorCode, type FieldErrors } from "./nomination";
import { checkPassword, hashPassword } from "./password";
import { endSession, getEmployee, startSession } from "./session";

export type AccountResult =
  | { status: "ok" }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "refused"; reason: ErrorCode }
  | { status: "failed" };

async function attempt(work: () => Promise<AccountResult>): Promise<AccountResult> {
  try {
    return await work();
  } catch (error) {
    console.error("Account request failed", error);
    return { status: "failed" };
  }
}

export const signUp = async (form: FormData) =>
  attempt(async () => {
    const { values, errors } = parseEmployee(form);
    const password = parsePassword(form);
    if (password.error) errors.password = password.error;
    if (Object.keys(errors).length > 0) return { status: "invalid", errors };

    if (!(await addAccount(values, await hashPassword(password.value)))) {
      return { status: "refused", reason: "accountExists" };
    }
    await startSession(values.civilId);
    return { status: "ok" };
  });

export const signIn = async (form: FormData) =>
  attempt(async () => {
    const civilId = cleanCivilId(String(form.get("civilId") ?? ""));
    const password = String(form.get("password") ?? "").slice(0, 200);
    const login = await findLogin(civilId);
    if (login?.lockedUntil && login.lockedUntil > new Date().toISOString()) {
      return { status: "refused", reason: "locked" };
    }
    if (!(await checkPassword(password, login?.passwordHash))) {
      if (login) await recordLogin(civilId, false);
      return { status: "refused", reason: "wrongLogin" };
    }
    await recordLogin(civilId, true);
    await startSession(civilId);
    return { status: "ok" };
  });

export const signOut = async () =>
  attempt(async () => {
    await endSession();
    return { status: "ok" };
  });

/** Changes the signed-in employee's details. The civil ID stays as it is. */
export const updateEmployee = async (form: FormData) =>
  attempt(async () => {
    const employee = await getEmployee();
    if (!employee) return { status: "refused", reason: "signedOut" };
    form.set("civilId", employee.civilId);
    const { values, errors } = parseEmployee(form);
    if (Object.keys(errors).length > 0) return { status: "invalid", errors };
    await updateAccount(values);
    return { status: "ok" };
  });
