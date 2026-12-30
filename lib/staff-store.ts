import type { Role } from "./access";
import type { Text } from "./i18n";
import { season } from "./programs";
import type { StaffValues } from "./staff-form";
import type { Profile } from "./profile";
import { call } from "./supabase";

// Server only. The database allows each of these to admins, and some also to section heads.

type ProfileRow = { full_name: string; civil_id: string | null; department: string; birth_date: string; phone: string };

/** An account found by its civil ID, and what it is on the staff already, if anything. */
export type FoundAccount = { email: string; profile: Profile; staff?: { role: Role; active: boolean } };

/** Someone who can be given programs, with how much they already have. */
export type StaffMember = { id: number; name: string; role: Role; active: boolean; programs: number; waiting: number };

/** What only an admin sees about them. */
export type StaffDetails = StaffMember & {
  categories: string[];
  can_edit_programs: boolean;
  email: string | null;
  joined: boolean;
  profile: ProfileRow | null;
  invite: string | null;
};

export type Transfer = {
  id: number;
  program: Text;
  from?: string;
  to?: string;
  by: string;
  reason?: string;
  at: Date;
};

export const listStaff = (token: string) => call<StaffMember[]>("staff_list", { p_season: season }, token);
export const listStaffDetails = (token: string) => call<StaffDetails[]>("staff_list", { p_season: season }, token);

export const saveStaffMember = (token: string, v: StaffValues, id?: string) =>
  call<number | null>(
    "save_staff",
    { p_id: id ? Number(id) : null, p_name: v.name, p_role: v.role, p_categories: v.categories, p_can_edit: v.canEditPrograms },
    token,
  );

/** Only for an admin. */
export async function findAccount(token: string, civilId: string): Promise<FoundAccount | undefined> {
  type Row = ProfileRow & { email: string; role: Role | null; active: boolean | null };
  const row = await call<Row | null>("find_account", { p_civil_id: civilId }, token);
  if (!row) return undefined;
  return {
    email: row.email,
    profile: { fullName: row.full_name, civilId, department: row.department, birthDate: row.birth_date, phone: row.phone },
    staff: row.role ? { role: row.role, active: row.active ?? false } : undefined,
  };
}

/** Gives an account a role. False if it changed since it was found, or has a role already. */
export const addStaffAccount = (token: string, civilId: string, email: string, v: StaffValues) =>
  call<boolean>(
    "add_staff_account",
    { p_civil_id: civilId, p_email: email, p_role: v.role, p_categories: v.categories, p_can_edit: v.canEditPrograms },
    token,
  );

export const setActive = (token: string, id: number, active: boolean) =>
  call<void>("set_staff_active", { p_id: id, p_active: active }, token);

export const renewInvite = (token: string, id: number) => call<void>("renew_invite", { p_id: id }, token);

/** Gives programs to someone, or to nobody. Every change is kept in the log. */
export const assignPrograms = (token: string, programs: number[], staff: number | null, reason: string) =>
  call<number>("assign_programs", { p_programs: programs, p_staff: staff, p_reason: reason }, token);

export async function readTransfers(token: string): Promise<Transfer[]> {
  type Row = {
    id: number; title_ar: string; title_en: string; from_name: string | null; to_name: string | null;
    by_name: string; reason: string | null; moved_at: string;
  };
  const rows = await call<Row[]>("transfer_log", {}, token);
  return rows.map((row) => ({
    id: row.id,
    program: { ar: row.title_ar, en: row.title_en },
    from: row.from_name ?? undefined,
    to: row.to_name ?? undefined,
    by: row.by_name,
    reason: row.reason ?? undefined,
    at: new Date(row.moved_at),
  }));
}
