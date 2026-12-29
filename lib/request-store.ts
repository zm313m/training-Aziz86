import type { ErrorCode, Nomination } from "./nomination";
import { toProgram, type ProgramRow } from "./program-store";
import { season, type Program } from "./programs";
import { signedTypes, type SignedType } from "./signed-file";
import { call } from "./supabase";

export type Decision = "approved" | "rejected";

export type SavedRequest = Nomination & {
  reference: string;
  /** Secret part of the manager's page address. Only the participant's page gets it. */
  managerToken?: string;
  submittedAt: Date;
  program: Program;
  decision?: Decision;
  rejectionReason?: string;
  signedAt?: Date;
};

type Row = {
  reference: string;
  full_name: string;
  civil_id: string;
  hire_date: string;
  job_title: string;
  education: string;
  entity: string;
  department: string;
  mobile: string;
  email: string;
  reason: string | null;
  submitted_at: string;
  manager_token: string | null;
  decision: Decision | null;
  rejection_reason: string | null;
  signed_at: string | null;
  program: ProgramRow;
};

/** Saves a request. A participant may have one in the season, not counting rejected ones. */
export const saveRequest = (programId: string, values: Nomination) =>
  call<{ token: string } | { error: ErrorCode }>("submit_request", {
    p_program_id: Number(programId),
    p_season: season,
    p_full_name: values.fullName,
    p_civil_id: values.civilId,
    p_hire_date: values.hireDate,
    p_job_title: values.jobTitle,
    p_education: values.education,
    p_entity: values.entity,
    p_department: values.department,
    p_mobile: values.mobile,
    p_email: values.email,
    p_reason: values.reason,
  });

async function find(field: "p_participant_token" | "p_manager_token", token: string): Promise<SavedRequest | undefined> {
  if (!/^[\w-]{32}$/.test(token)) return undefined;
  const row = await call<Row | null>("get_request", { [field]: token });
  if (!row) return undefined;
  return {
    reference: row.reference,
    managerToken: row.manager_token ?? undefined,
    submittedAt: new Date(row.submitted_at),
    program: toProgram(row.program),
    fullName: row.full_name,
    civilId: row.civil_id,
    hireDate: row.hire_date,
    jobTitle: row.job_title,
    education: row.education,
    entity: row.entity,
    department: row.department,
    mobile: row.mobile,
    email: row.email,
    reason: row.reason ?? "",
    decision: row.decision ?? undefined,
    rejectionReason: row.rejection_reason ?? undefined,
    signedAt: row.signed_at ? new Date(row.signed_at) : undefined,
  };
}

/** Finds a request by the participant's private address. */
export const findByToken = (token: string) => find("p_participant_token", token);

/** Finds a request by the manager's private address. */
export const findByManagerToken = (token: string) => find("p_manager_token", token);

/** Records the manager's decision. The first one counts and is never replaced. */
export const saveDecision = (managerToken: string, decision: Decision, reason: string) =>
  call<void>("decide_request", { p_manager_token: managerToken, p_decision: decision, p_reason: reason });

/** Keeps the signed form, in place of any earlier one. Only an approved request takes it. */
export async function saveSignedFile(token: string, type: SignedType, bytes: Uint8Array) {
  const saved = await call<boolean>("save_signed_form", {
    p_participant_token: token,
    p_type: signedTypes[type],
    p_file: Buffer.from(bytes).toString("base64"),
  });
  if (!saved) throw new Error("The request does not take a signed form");
}

export async function readSignedFile(token: string) {
  if (!/^[\w-]{32}$/.test(token)) return undefined;
  const found = await call<{ reference: string; type: string; file: string } | null>("get_signed_form", {
    p_participant_token: token,
  });
  return found ? { ...found, file: Buffer.from(found.file, "base64") } : undefined;
}
