import { cache } from "react";
import type { Counts } from "./admin-counts";
import type { Filters, ListedRequest, RequestPage } from "./admin-filters";
import { kuwaitDay } from "./i18n";
import type { Nomination } from "./nomination";
import type { ProgramValues } from "./program-form";
import { season } from "./programs";
import { toRequest, type Decision, type RequestRow } from "./request-store";
import type { SignedForm } from "./signed-file";
import { ask, call } from "./supabase";

// Server only. Every call carries the staff member's token, and the database checks it again.

type RequestSummary = {
  id: number;
  reference: string;
  full_name: string;
  entity: string;
  submitted_at: string;
  decision: Decision | null;
  signed_at: string | null;
};
export type ListRow = RequestSummary & {
  category: string;
  title_ar: string;
  title_en: string;
  staff_name: string | null;
};

const toListed = (row: RequestSummary): Omit<ListedRequest, "category" | "program"> => ({
  id: row.id,
  reference: row.reference,
  fullName: row.full_name,
  entity: row.entity,
  day: kuwaitDay(new Date(row.submitted_at)),
  status: row.decision ?? (row.signed_at ? "review" : "pending"),
});

export const isId = (id: string) => /^\d{1,15}$/.test(id);

/** A row of a list that covers many programs. */
export const fromListRow = (row: ListRow): ListedRequest => ({
  ...toListed(row),
  category: row.category,
  program: { ar: row.title_ar, en: row.title_en },
  staffName: row.staff_name ?? undefined,
});

/** One page of this season's requests, newest first. */
export async function listRequests(token: string, { search, category, status, staff, page }: Filters): Promise<RequestPage> {
  const found = await call<{ total: number; rows: ListRow[] }>(
    "staff_requests",
    { p_season: season, p_search: search, p_category: category, p_status: status, p_staff: staff, p_page: page },
    token,
  );
  return {
    total: found.total,
    rows: found.rows.map(fromListRow),
  };
}

/** A request in the list of its program, with what the printed list needs. */
export type ProgramRequest = Omit<ListedRequest, "category" | "program"> & Pick<Nomination, "civilId" | "jobTitle" | "department" | "mobile">;

/** The requests of one program, by name. */
export async function listProgramRequests(token: string, program: number): Promise<ProgramRequest[]> {
  const filter = new URLSearchParams({
    program_id: `eq.${program}`,
    select: "id,reference,full_name,civil_id,job_title,entity,department,mobile,submitted_at,decision,signed_at",
    order: "full_name,id",
  });
  type Row = RequestSummary & { civil_id: string; job_title: string; department: string; mobile: string };
  const rows = await ask<Row[]>(`rest/v1/requests?${filter}`, { token });
  return rows.map((row) => ({ ...toListed(row), civilId: row.civil_id, jobTitle: row.job_title, department: row.department, mobile: row.mobile }));
}

/** How many requests each program has. Programs without any are left out. Asked once for the menu and the page together. */
export const countRequests = cache(async (token: string) => {
  const rows = await call<(Counts & { program_id: number })[]>("admin_stats", { p_season: season }, token);
  return new Map<number, Counts>(rows.map(({ program_id, ...counts }) => [program_id, counts]));
});

export async function findRequest(token: string, id: string) {
  if (!isId(id)) return undefined;
  type Row = RequestRow & { staff_name: string | null; decided_by: string | null; manager_name: string | null; mailed_at: string | null };
  const row = await call<Row | null>("admin_request", { p_id: Number(id) }, token);
  return row ? { ...toRequest(row), staffName: row.staff_name, decidedBy: row.decided_by, managerName: row.manager_name, mailed: Boolean(row.mailed_at) } : undefined;
}

/** Records a decision. The first one counts and is never replaced. */
export const saveAdminDecision = (token: string, id: string, decision: Decision, reason: string) =>
  call<void>("admin_decide", { p_id: Number(id), p_decision: decision, p_reason: reason }, token);

/** Deletes a request for good. The database lets only an admin do it. */
export const removeRequest = (token: string, id: string) => call<void>("delete_request", { p_id: Number(id) }, token);

export const findSignedForm = (token: string, id: string) =>
  call<SignedForm | null>("admin_signed_form", { p_id: Number(id) }, token);

const one = (id: string) => `rest/v1/programs?${new URLSearchParams({ id: `eq.${id}`, select: "id" })}`;

/** Changes a program, or adds one when there is no id. */
export async function writeProgram(token: string, values: ProgramValues, id?: string) {
  const changed = id
    ? await ask<unknown[]>(one(id), { method: "PATCH", body: values, token })
    : await ask<unknown[]>("rest/v1/programs?select=id", { method: "POST", body: { ...values, season }, token });
  if (changed.length !== 1) throw new Error("The program was not saved");
}

export async function removeProgram(token: string, id: string) {
  const removed = await ask<unknown[]>(one(id), { method: "DELETE", token });
  if (removed.length !== 1) throw new Error("The program was not deleted");
}
