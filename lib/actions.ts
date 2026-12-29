"use server";

import { parseNomination, type FieldErrors } from "./nomination";
import { getEmployee } from "./session";
import { saveApproval, saveNomination } from "./storage";

export type SubmitResult =
  | { status: "ok"; token: string }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "failed" };

/** Checks a nomination and saves it, waiting for the manager's approval. */
export async function submitNomination(form: FormData): Promise<SubmitResult> {
  // A signed-in employee can only register themselves.
  const employee = await getEmployee();
  if (employee) form.set("civilId", employee.civilId);

  const { values, program, errors } = parseNomination(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  try {
    const result = await saveNomination(program, values);
    if ("error" in result) return { status: "invalid", errors: { programs: result.error } };
    return { status: "ok", token: result.token };
  } catch (error) {
    console.error("Could not save nomination", error);
    return { status: "failed" };
  }
}

/** Records which of the requested programs the manager approves. */
export async function approvePrograms(managerToken: string, approved: string[]): Promise<"ok" | "failed"> {
  if (typeof managerToken !== "string" || !Array.isArray(approved)) return "failed";
  try {
    return (await saveApproval(managerToken, approved)) ? "ok" : "failed";
  } catch (error) {
    console.error("Could not save approval", error);
    return "failed";
  }
}
