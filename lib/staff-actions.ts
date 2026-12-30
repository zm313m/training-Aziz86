"use server";

import { revalidatePath } from "next/cache";
import { getStaff, joinWithInvite } from "./admin-session";
import { isId } from "./admin-store";
import type { Failure, Result } from "./admin-texts";
import { parseStaff, type StaffErrors } from "./staff-form";
import { assignPrograms, renewInvite, saveStaffMember, setActive } from "./staff-store";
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

export async function join(invite: string, email: string, password: string): Promise<Result> {
  if ([invite, email, password].some((text) => typeof text !== "string" || text.length > 200)) return refused("failed");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return refused("badEmail");
  if (password.length < 10) return refused("weakPassword");
  try {
    const reason = await joinWithInvite(invite, email.trim(), password);
    return reason ? refused(reason) : { status: "ok" };
  } catch (error) {
    console.error("Could not join", error);
    return refused("failed");
  }
}
