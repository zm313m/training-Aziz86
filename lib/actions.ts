"use server";

import { maxReason, parseNomination, type FieldErrors } from "./nomination";
import { saveDecision, saveRequest } from "./request-store";
import { getAccount } from "./session";

export type SubmitResult =
  | { status: "ok"; token: string }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "signedOut" }
  | { status: "failed" };

/** Checks a nomination and saves it, waiting for the manager's decision. */
export async function submitNomination(form: FormData): Promise<SubmitResult> {
  const { values, program, errors } = parseNomination(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  try {
    const account = await getAccount();
    if (!account) return { status: "signedOut" };
    const result = await saveRequest(account.token, program, values);
    if ("error" in result) return { status: "invalid", errors: { programs: result.error } };
    return { status: "ok", token: result.token };
  } catch (error) {
    console.error("Could not save nomination", error);
    return { status: "failed" };
  }
}

/** Records whether the manager approves the request. A rejection needs a reason. */
export async function decide(managerToken: string, decision: string, reason: string): Promise<"ok" | "failed"> {
  if (typeof managerToken !== "string" || typeof reason !== "string") return "failed";
  if (decision !== "approved" && decision !== "rejected") return "failed";
  const text = reason.trim();
  if (decision === "rejected" && (!text || text.length > maxReason)) return "failed";
  try {
    await saveDecision(managerToken, decision, text);
    return "ok";
  } catch (error) {
    console.error("Could not save the decision", error);
    return "failed";
  }
}
