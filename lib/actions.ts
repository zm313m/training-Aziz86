"use server";

import { randomBytes } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { parseNomination, type FieldErrors } from "./nomination";
import { getProgram } from "./programs";

export type SubmitResult =
  | { status: "ok"; reference: string }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "failed" };

/** Checks a nomination and adds it as one line to data/nominations.jsonl. */
export async function submitNomination(
  categoryId: string,
  programId: string,
  form: FormData,
): Promise<SubmitResult> {
  if (!getProgram(categoryId, programId)) return { status: "failed" };

  const { values, errors } = parseNomination(form);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const reference = `TR-${randomBytes(4).toString("hex").toUpperCase()}`;
  const record = { reference, submittedAt: new Date().toISOString(), categoryId, programId, ...values };

  try {
    const folder = path.join(process.cwd(), "data");
    await mkdir(folder, { recursive: true });
    await appendFile(path.join(folder, "nominations.jsonl"), `${JSON.stringify(record)}\n`, "utf8");
  } catch (error) {
    console.error("Could not save nomination", error);
    return { status: "failed" };
  }
  return { status: "ok", reference };
}
