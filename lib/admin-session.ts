import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Access } from "./access";
import type { Failure } from "./admin-texts";
import type { Lang } from "./i18n";
import { ask, call, SupabaseError } from "./supabase";

// Server only. Supabase checks the password and gives a token that lasts about an hour.
// The token stays in a cookie that the page's own code cannot read. After it ends, the admin signs in again.
const cookieName = "admin-session";

type Session = { access_token: string; expires_in: number };
type AccessRow = Omit<Access, "canEditPrograms"> & { can_edit_programs: boolean };

/** Asks the database who this is. Nobody, if the account is not of the staff or was stopped. */
async function readAccess(token: string): Promise<Access | undefined> {
  const row = await call<AccessRow | null>("my_access", {}, token);
  if (!row) return undefined;
  const { can_edit_programs: canEditPrograms, ...rest } = row;
  return { ...rest, canEditPrograms };
}

/** The reason Supabase refused, in words the page has. Anything unexpected is thrown on. */
function reasonOf(error: unknown): Failure {
  if (!(error instanceof SupabaseError)) throw error;
  if (error.status === 429) return "tooMany";
  if (error.code === "weak_password") return "weakPassword";
  if (error.code === "email_not_confirmed") return "confirmEmail";
  if (error.code === "email_address_invalid" || error.code === "validation_failed") return "badEmail";
  if (error.status === 400) return "wrongLogin";
  throw error;
}

const checkPassword = (email: string, password: string) =>
  ask<Session>("auth/v1/token?grant_type=password", { method: "POST", body: { email, password } });

/** Ends a token at Supabase. The cookie is removed even if Supabase does not answer. */
const revoke = (token: string) => ask("auth/v1/logout?scope=local", { method: "POST", token }).catch(() => undefined);

async function open({ access_token: token, expires_in: maxAge }: Session): Promise<Failure | undefined> {
  if (!(await readAccess(token))) {
    await revoke(token);
    return "notAdmin";
  }
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

/** Signs a staff member in. Gives the reason if it was refused. */
export async function startAdminSession(email: string, password: string): Promise<Failure | undefined> {
  let session: Session;
  try {
    session = await checkPassword(email, password);
  } catch (error) {
    return reasonOf(error);
  }
  return open(session);
}

/** The name an invitation was made for, if its link still works. */
export const findInvite = async (invite: string) =>
  /^[\w-]{32}$/.test(invite) ? ((await call<string | null>("get_invite", { p_token: invite })) ?? undefined) : undefined;

/** Makes the account of someone who was invited, and signs them in. An account they already have is used as it is. */
export async function joinWithInvite(invite: string, email: string, password: string): Promise<Failure | undefined> {
  if (!(await findInvite(invite))) return "inviteEnded";
  let session: Partial<Session>;
  try {
    session = await ask<Partial<Session>>("auth/v1/signup", { method: "POST", body: { email, password } }).catch((error) => {
      const exists = error instanceof SupabaseError && ["user_already_exists", "email_exists"].includes(error.code);
      if (exists) return {};
      throw error;
    });
    // No session yet: the account was there before, or its email has to be confirmed first.
    if (!session.access_token) session = await checkPassword(email, password);
  } catch (error) {
    return reasonOf(error);
  }
  const { access_token = "", expires_in = 0 } = session;
  if (!(await call<boolean>("accept_invite", { p_token: invite }, access_token))) {
    await revoke(access_token);
    return "inviteEnded";
  }
  return open({ access_token, expires_in });
}

export async function endAdminSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  jar.delete(cookieName);
  if (token) await revoke(token);
}

/** The signed-in staff member and their token, or undefined. Checked with the database once per page. */
export const getStaff = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return undefined;
  try {
    const access = await readAccess(token);
    return access && { token, access };
  } catch (error) {
    if (error instanceof SupabaseError && [401, 403].includes(error.status)) return undefined;
    throw error;
  }
});

/** For every staff page: sends visitors to the sign-in page, and staff without this permission to their first page. */
export async function requireStaff(lang: Lang, allowed: (access: Access) => boolean = () => true) {
  const staff = (await getStaff()) ?? redirect(`/${lang}/admin/sign-in`);
  if (!allowed(staff.access)) redirect(`/${lang}/admin`);
  return staff;
}
