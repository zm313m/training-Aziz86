"use server";

import { revalidatePath } from "next/cache";
import { saveApproval } from "./approval-store";
import { maxReason, parseNomination, type FieldErrors } from "./nomination";
import { saveDecision, saveRequest, type Decision } from "./request-store";
import { getAccount } from "./session";

export type SubmitResult =
  | { status: "ok"; token: string }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "signedOut" }
  | { status: "failed" };

/** Checks a nomination and saves it, waiting for the manager's decision. */
export async function submitNomination(form: FormData): Promise<SubmitResult> {
  const { values, program, managerCivilId, errors } = parseNomination(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  try {
    const account = await getAccount();
    if (!account) return { status: "signedOut" };
    const result = await saveRequest(account.token, program, values, managerCivilId);
    if ("error" in result) {
      const field = result.error === "managerSelf" || result.error === "managerMissing" ? "managerCivilId" : "programs";
      return { status: "invalid", errors: { [field]: result.error } };
    }
    return { status: "ok", token: result.token };
  } catch (error) {
    console.error("Could not save nomination", error);
    return { status: "failed" };
  }
}

type Outcome = "ok" | "failed";

/** Checks a decision and saves it. A rejection needs a reason. */
async function record(decision: string, reason: string, save: (decision: Decision, reason: string) => Promise<unknown>): Promise<Outcome> {
  if (typeof reason !== "string" || (decision !== "approved" && decision !== "rejected")) return "failed";
  const text = reason.trim();
  if (decision === "rejected" && (!text || text.length > maxReason)) return "failed";
  try {
    await save(decision, text);
    return "ok";
  } catch (error) {
    console.error("Could not save the decision", error);
    return "failed";
  }
}

/** The manager's decision through the private link of an older request. */
export async function decide(managerToken: string, decision: string, reason: string): Promise<Outcome> {
  if (typeof managerToken !== "string") return "failed";
  return record(decision, reason, (checked, text) => saveDecision(managerToken, checked, text));
}

/** The signed-in manager's decision on a request that was sent to them. */
export async function decideMine(id: string, decision: string, reason: string): Promise<Outcome> {
  if (typeof id !== "string" || !/^\d{1,9}$/.test(id)) return "failed";
  const result = await record(decision, reason, async (checked, text) => {
    const account = await getAccount();
    if (!account) throw new Error("Not signed in");
    await saveApproval(account.token, id, checked, text);
  });
  if (result === "ok") revalidatePath("/", "layout");
  return result;
}
