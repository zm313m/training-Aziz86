"use server";

import { parseNomination, type FieldErrors } from "./nomination";
import { getProgram } from "./programs";
import { saveNomination } from "./storage";

export type SubmitResult =
  | { status: "ok"; token: string }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "failed" };

/** Checks a nomination and saves it, ready to print and sign. */
export async function submitNomination(
  categoryId: string,
  programId: string,
  form: FormData,
): Promise<SubmitResult> {
  if (!getProgram(categoryId, programId)) return { status: "failed" };

  const { values, errors } = parseNomination(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  try {
    return { status: "ok", token: await saveNomination(categoryId, programId, values) };
  } catch (error) {
    console.error("Could not save nomination", error);
    return { status: "failed" };
  }
}
