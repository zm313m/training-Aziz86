import { redirect } from "next/navigation";
import type { Access } from "./access";
import type { Lang } from "./i18n";
import { checkPassword, getAccount, makeAccount, reasonOf, requireAccount, revoke, startSession, type AuthFailure } from "./session";
import type { Session } from "./session-cookies";
import { call } from "./supabase";

// Server only. The staff sign in like everyone else. What they may do comes with their account.

/** The signed-in staff member and their token, or undefined. */
export async function getStaff() {
  const account = await getAccount();
  return account?.access && { token: account.token, access: account.access };
}

/** For every staff page: sends others to the home page, and staff without this permission to their first page. */
export async function requireStaff(lang: Lang, allowed: (access: Access) => boolean = () => true) {
  const account = await requireAccount(lang);
  const access = account.access ?? redirect(`/${lang}`);
  if (!allowed(access)) redirect(`/${lang}/admin`);
  return { token: account.token, access };
}

/** The name an invitation was made for, if its link still works. */
export const findInvite = async (invite: string) =>
  /^[\w-]{32}$/.test(invite) ? ((await call<string | null>("get_invite", { p_token: invite })) ?? undefined) : undefined;

/** Makes the account of someone who was invited, and signs them in. An account they already have is used as it is. */
export async function joinWithInvite(invite: string, email: string, password: string): Promise<AuthFailure | undefined> {
  if (!(await findInvite(invite))) return "inviteEnded";
  let session: Partial<Session>;
  try {
    session = await makeAccount(email, password).catch((error) => {
      if (reasonOf(error) === "accountExists") return {};
      throw error;
    });
    if (!session.access_token) session = await checkPassword(email, password);
  } catch (error) {
    return reasonOf(error);
  }
  const ready = session as Session;
  if (!(await call<boolean>("accept_invite", { p_token: invite }, ready.access_token))) {
    await revoke(ready.access_token);
    return "inviteEnded";
  }
  await startSession(ready);
}
