"use server";

import { revalidatePath } from "next/cache";
import { statuses, type Filters, type RequestPage } from "./admin-filters";
import { getStaff } from "./admin-session";
import { isId, listRequests, removeProgram, removeRequest, saveAdminDecision, writeProgram } from "./admin-store";
import type { Failure, Result } from "./admin-texts";
import { mailApproval } from "./approval-mail";
import { getCategory } from "./categories";
import { cleanCivilId, maxReason } from "./nomination";
import { parseProgram, type ProgramErrors } from "./program-form";
import { SupabaseError } from "./supabase";

const refused = (reason: Failure): Result => ({ status: "refused", reason });

/** So that pages opened earlier show the change too. */
const refreshPages = () => revalidatePath("/", "layout");

/** Finds requests. The search is sent this way so that names never appear in a page address. */
export async function findRequests(filters: Filters): Promise<RequestPage | "signedOut" | "failed"> {
  const { search, category, status, staff, page } = filters ?? {};
  if (typeof search !== "string" || search.length > 120) return "failed";
  if (category !== "" && !getCategory(category)) return "failed";
  if (status !== "" && !(statuses as readonly string[]).includes(status)) return "failed";
  if (!Number.isSafeInteger(staff) || staff < 0) return "failed";
  if (!Number.isInteger(page) || page < 1 || page > 100_000) return "failed";
  try {
    const signedIn = await getStaff();
    if (!signedIn) return "signedOut";
    const digits = cleanCivilId(search);
    const text = /^\d+$/.test(digits) ? digits : search.trim();
    return await listRequests(signedIn.token, { search: text, category, status, staff, page });
  } catch (error) {
    console.error("Could not list the requests", error);
    return "failed";
  }
}

/** Decides a request. When the session has ended, the page asks to sign in as soon as it is made again. */
export async function decideAsAdmin(id: string, decision: string, reason: string): Promise<"ok" | "failed"> {
  if (typeof id !== "string" || !isId(id) || typeof reason !== "string") return "failed";
  if (decision !== "approved" && decision !== "rejected") return "failed";
  const text = reason.trim();
  if (decision === "rejected" && (!text || text.length > maxReason)) return "failed";
  try {
    const signedIn = await getStaff();
    if (signedIn) {
      await saveAdminDecision(signedIn.token, id, decision, text);
      if (decision === "approved") await mailApproval(signedIn.token, id);
    }
    refreshPages();
    return "ok";
  } catch (error) {
    console.error("Could not save the decision", error);
    return "failed";
  }
}

export async function deleteRequest(id: string): Promise<Result> {
  if (typeof id !== "string" || !isId(id)) return refused("failed");
  try {
    const signedIn = await getStaff();
    if (!signedIn) return refused("signedOut");
    await removeRequest(signedIn.token, id);
    refreshPages();
    return { status: "ok" };
  } catch (error) {
    if (error instanceof SupabaseError && error.status === 403) return refused("notAllowed");
    console.error("Could not delete the request", error);
    return refused("failed");
  }
}

export async function saveProgram(
  id: string | undefined,
  form: FormData,
): Promise<Result | { status: "invalid"; errors: ProgramErrors }> {
  if (id !== undefined && (typeof id !== "string" || !isId(id))) return refused("failed");
  const { row, errors } = parseProgram(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };
  try {
    const signedIn = await getStaff();
    if (!signedIn) return refused("signedOut");
    await writeProgram(signedIn.token, row, id);
    refreshPages();
    return { status: "ok" };
  } catch (error) {
    console.error("Could not save the program", error);
    return refused("failed");
  }
}

export async function deleteProgram(id: string): Promise<Result> {
  if (typeof id !== "string" || !isId(id)) return refused("failed");
  try {
    const signedIn = await getStaff();
    if (!signedIn) return refused("signedOut");
    await removeProgram(signedIn.token, id);
    refreshPages();
    return { status: "ok" };
  } catch (error) {
    // 23503: requests still point to this program.
    if (error instanceof SupabaseError && error.code === "23503") return refused("hasRequests");
    console.error("Could not delete the program", error);
    return refused("failed");
  }
}
