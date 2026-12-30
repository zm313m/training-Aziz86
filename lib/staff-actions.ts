"use server";

import { revalidatePath } from "next/cache";
import { getStaff } from "./admin-session";
import { isId } from "./admin-store";
import type { Failure, Result } from "./admin-texts";
import { parseStaff, type StaffErrors } from "./staff-form";
import { cleanCivilId, isCivilId } from "./nomination";
import { addStaffAccount, assignPrograms, findAccount, renewInvite, saveStaffMember, setActive, type FoundAccount } from "./staff-store";
import { SupabaseError } from "./supabase";

const refused = (reason: Failure): Result => ({ status: "refused", reason });

/** Runs a change as the signed-in person, then makes the pages show it. */
async function change(what: string, work: (token: string) => Promise<unknown>): Promise<Result> {
  try {
    const signedIn = await getStaff();
    if (!signedIn) return refused("signedOut");
    await work(signedIn.token);
    revalidatePath("/", "layout");
    return { status: "ok" };
  } catch (error) {
    if (error instanceof SupabaseError && error.code === "42501") return refused("notAllowed");
    console.error(`Could not ${what}`, error);
    return refused("failed");
  }
}

const isNumber = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;

export async function saveStaff(
  id: string | undefined,
  form: FormData,
): Promise<Result | { status: "invalid"; errors: StaffErrors }> {
  if (id !== undefined && (typeof id !== "string" || !isId(id))) return refused("failed");
  const { values, errors } = parseStaff(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  return change("save the staff member", (token) => saveStaffMember(token, values, id));
}

/** Whose account has this civil ID. */
export async function findByCivilId(
  value: string,
): Promise<{ status: "found"; account: FoundAccount } | { status: "none" } | { status: "refused"; reason: Failure }> {
  const civilId = typeof value === "string" ? cleanCivilId(value) : "";
  if (!isCivilId(civilId)) return { status: "none" };
  try {
    const signedIn = await getStaff();
    if (!signedIn) return { status: "refused", reason: "signedOut" };
    const account = await findAccount(signedIn.token, civilId);
    return account ? { status: "found", account } : { status: "none" };
  } catch (error) {
    if (error instanceof SupabaseError && error.code === "42501") return { status: "refused", reason: "notAllowed" };
    console.error("Could not look for the account", error);
    return { status: "refused", reason: "failed" };
  }
}

/** Gives a found account its role. */
export async function addAccount(
  civilId: string,
  email: string,
  form: FormData,
): Promise<Result | { status: "invalid"; errors: StaffErrors }> {
  if (typeof civilId !== "string" || !isCivilId(civilId) || typeof email !== "string") return refused("failed");
  const { values, errors } = parseStaff(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  let added = false;
  const result = await change("add the account to the staff", async (token) => {
    added = await addStaffAccount(token, civilId, email, values);
  });
  return result.status === "ok" && !added ? refused("accountChanged") : result;
}

export async function setStaffActive(id: number, active: boolean): Promise<Result> {
  if (!isNumber(id) || typeof active !== "boolean") return refused("failed");
  return change("stop or resume the account", (token) => setActive(token, id, active));
}

export async function makeNewInvite(id: number): Promise<Result> {
  if (!isNumber(id)) return refused("failed");
  return change("renew the invitation", (token) => renewInvite(token, id));
}

export async function assign(programs: number[], staff: number | null, reason: string): Promise<Result> {
  if (!Array.isArray(programs) || programs.length === 0 || programs.length > 500 || !programs.every(isNumber)) return refused("failed");
  if ((staff !== null && !isNumber(staff)) || typeof reason !== "string" || reason.length > 300) return refused("failed");
  return change("give out the programs", (token) => assignPrograms(token, programs, staff, reason));
}
