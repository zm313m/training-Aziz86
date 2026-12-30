import type { ListedRequest } from "./admin-filters";
import { fromListRow, type ListRow } from "./admin-store";
import { toRequest, type Decision, type RequestRow } from "./request-store";
import { call } from "./supabase";

// Server only. What a direct manager sees and decides. The database gives each account only its own.

export const listApprovals = async (token: string): Promise<ListedRequest[]> =>
  (await call<ListRow[]>("my_approvals", {}, token)).map(fromListRow);

export async function findApproval(token: string, id: string) {
  if (!/^\d{1,9}$/.test(id)) return undefined;
  const row = await call<RequestRow | null>("my_approval", { p_id: Number(id) }, token);
  return row ? toRequest(row) : undefined;
}

/** The first decision counts and is never replaced. */
export const saveApproval = (token: string, id: string, decision: Decision, reason: string) =>
  call<void>("decide_approval", { p_id: Number(id), p_decision: decision, p_reason: reason }, token);
